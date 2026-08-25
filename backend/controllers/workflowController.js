const Workflow = require('../models/Workflow');
const WorkflowExecution = require('../models/WorkflowExecution');
const AutomationRule = require('../models/AutomationRule');
const ApprovalRequest = require('../models/ApprovalRequest');
const workflowEngine = require('../services/workflowEngine');
const approvalEngine = require('../services/approvalEngine');

exports.createWorkflow = async (req, res) => {
  try {
    const { name, description, triggerEvent, nodes, edges } = req.body;
    
    
    const createdBy = req.user ? req.user.id : '000000000000000000000000'; 
    
    const workflow = new Workflow({
      name,
      description,
      triggerEvent,
      nodes,
      edges,
      createdBy
    });

    await workflow.save();
    res.status(201).json({ success: true, data: workflow });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getWorkflows = async (req, res) => {
  try {
    const workflows = await Workflow.find();
    res.status(200).json({ success: true, data: workflows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.executeWorkflow = async (req, res) => {
  try {
    const { id } = req.params;
    const payload = req.body;

    const execution = await workflowEngine.startWorkflow(id, payload);
    res.status(200).json({ success: true, data: execution });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getExecutionHistory = async (req, res) => {
  try {
    const executions = await WorkflowExecution.find().sort({ createdAt: -1 }).populate('workflowId', 'name');
    res.status(200).json({ success: true, data: executions });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.createRule = async (req, res) => {
  try {
    const rule = new AutomationRule(req.body);
    await rule.save();
    res.status(201).json({ success: true, data: rule });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getRules = async (req, res) => {
  try {
    const rules = await AutomationRule.find();
    res.status(200).json({ success: true, data: rules });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const totalExecutions = await WorkflowExecution.countDocuments();
    const successfulExecutions = await WorkflowExecution.countDocuments({ status: 'COMPLETED' });
    const failedExecutions = await WorkflowExecution.countDocuments({ status: 'FAILED' });
    
    const successRate = totalExecutions > 0 ? (successfulExecutions / totalExecutions) * 100 : 0;
    
    
    const mostUsed = await WorkflowExecution.aggregate([
      { $group: { _id: '$workflowId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    
    await Workflow.populate(mostUsed, { path: '_id', select: 'name' });

    res.status(200).json({
      success: true,
      data: {
        totalExecutions,
        successfulExecutions,
        failedExecutions,
        successRate,
        mostUsed: mostUsed.map(m => ({ id: m._id?._id, name: m._id?.name, count: m.count }))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.createApproval = async (req, res) => {
  
  try {
    const request = new ApprovalRequest(req.body);
    await request.save();
    res.status(201).json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getApprovals = async (req, res) => {
  try {
    
    const approvals = await ApprovalRequest.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: approvals });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.processApproval = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, comments } = req.body;
    
    const userId = req.user ? req.user.id : '000000000000000000000000';
    
    const approval = await approvalEngine.processApproval(id, userId, status, comments);
    res.status(200).json({ success: true, data: approval });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
