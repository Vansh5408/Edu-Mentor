const Workflow = require('../models/Workflow');
const WorkflowExecution = require('../models/WorkflowExecution');
const WorkflowQueue = require('../models/WorkflowQueue');
const ruleEngine = require('./ruleEngine');
const approvalEngine = require('./approvalEngine');
const logger = require('../utils/logger');

class WorkflowEngine {
  constructor() {
    approvalEngine.setResumeHandler((executionId, stepId, isApproved) =>
      this.resumeWorkflowAfterApproval(executionId, stepId, isApproved)
    );
  }

  async startWorkflow(workflowId, triggerPayload, organizationId = null) {
    const query = organizationId ? { _id: workflowId, organizationId } : { _id: workflowId };
    const workflow = await Workflow.findOne(query);
    if (!workflow || !workflow.isActive) {
      throw new Error('Workflow not found or inactive');
    }

    const nodes = Array.isArray(workflow.nodes) ? workflow.nodes : [];
    const startNode = nodes.find(n => n && n.type === 'start');
    if (!startNode) {
      throw new Error('Workflow has no start node');
    }

    const execution = new WorkflowExecution({
      workflowId: workflow._id,
      status: 'IN_PROGRESS',
      triggerPayload,
      stateData: { trigger: triggerPayload },
      currentStepId: startNode.id,
      executionLogs: [{
        stepId: startNode.id,
        action: 'START_WORKFLOW',
        status: 'SUCCESS',
        message: 'Workflow started'
      }]
    });

    await execution.save();

    await this.triggerNextStep(execution._id, workflow, startNode.id);
    return execution;
  }

  async triggerNextStep(executionId, workflow, currentStepId, handleType = null) {
    if (!workflow) return;
    const execution = await WorkflowExecution.findById(executionId);
    if (!execution || execution.status !== 'IN_PROGRESS') return;

    const allEdges = Array.isArray(workflow.edges) ? workflow.edges : [];
    let edges = allEdges.filter(e => e && e.source === currentStepId);

    if (handleType) {
      edges = edges.filter(e => e.sourceHandle === handleType);
    }

    if (edges.length === 0) {
      await this.completeWorkflow(executionId);
      return;
    }

    for (const edge of edges) {
      const targetNodeId = edge.target;
      await WorkflowQueue.create({
        workflowExecutionId: executionId,
        stepId: targetNodeId,
        payload: execution.stateData,
        status: 'PENDING'
      });
    }
  }

  async executeStep(executionId, stepId) {
    const execution = await WorkflowExecution.findById(executionId).populate('workflowId');
    if (!execution || execution.status !== 'IN_PROGRESS') return;

    const workflow = execution.workflowId;
    if (!workflow || !Array.isArray(workflow.nodes)) {
      execution.status = 'FAILED';
      execution.executionLogs.push({
        stepId,
        action: 'WORKFLOW_LOAD',
        status: 'ERROR',
        message: 'Associated workflow not found'
      });
      await execution.save();
      return;
    }

    const node = workflow.nodes.find(n => n && n.id === stepId);
    if (!node) {
      throw new Error(`Node ${stepId} not found in workflow`);
    }

    const nodeData = node.data || {};
    execution.currentStepId = stepId;
    let nextHandle = null;
    let status = 'SUCCESS';
    let message = 'Step completed';

    try {
      switch (node.type) {
        case 'condition': {
          const conditionResult = ruleEngine.evaluate(nodeData.conditions, execution.stateData);
          nextHandle = conditionResult ? 'true' : 'false';
          message = `Condition evaluated to ${conditionResult}`;
          break;
        }
        case 'approval':
          await approvalEngine.createApprovalRequest(execution, node);
          status = 'WAITING';
          message = 'Waiting for approval';
          break;
        case 'email':
          logger.info(`Sending email to ${nodeData.to} with subject: ${nodeData.subject}`);
          break;
        case 'data_update':
          logger.info(`Updating data: ${JSON.stringify(nodeData)}`);
          break;
        case 'end':
          await this.completeWorkflow(executionId);
          return;
        default:
          logger.info(`Executing generic node: ${node.type}`);
          break;
      }
    } catch (err) {
      status = 'ERROR';
      message = err.message;
      execution.status = 'FAILED';
    }

    execution.executionLogs.push({
      stepId,
      action: node.type,
      status,
      message
    });

    await execution.save();

    if (status === 'SUCCESS') {
      await this.triggerNextStep(executionId, workflow, stepId, nextHandle);
    }
  }

  async completeWorkflow(executionId) {
    await WorkflowExecution.findByIdAndUpdate(executionId, {
      status: 'COMPLETED',
      completedAt: new Date()
    });
  }

  async resumeWorkflowAfterApproval(executionId, stepId, isApproved) {
    const execution = await WorkflowExecution.findById(executionId).populate('workflowId');
    if (!execution || !execution.workflowId) return;

    const nextHandle = isApproved ? 'approved' : 'rejected';

    execution.executionLogs.push({
      stepId,
      action: 'approval',
      status: 'SUCCESS',
      message: `Approval ${isApproved ? 'granted' : 'denied'}`
    });
    await execution.save();

    await this.triggerNextStep(executionId, execution.workflowId, stepId, nextHandle);
  }
}

module.exports = new WorkflowEngine();
