const mongoose = require('mongoose');
const Workflow = require('../models/Workflow');
const WorkflowExecution = require('../models/WorkflowExecution');
const AutomationRule = require('../models/AutomationRule');
const ApprovalRequest = require('../models/ApprovalRequest');
const workflowEngine = require('../services/workflowEngine');
const approvalEngine = require('../services/approvalEngine');
const logger = require('../utils/logger');

const requireUserId = (req, res) => {
  const userId = req.user?._id || req.user?.id;
  if (!userId) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return null;
  }
  return userId;
};

const requireOrgId = (req, res) => {
  const orgId = req.tenant?._id || req.user?.tenantId;
  if (!orgId) {
    res.status(403).json({ success: false, error: 'Tenant context is required' });
    return null;
  }
  return orgId;
};

const getTenantWorkflowIds = async (orgId) => {
  return await Workflow.find({ organizationId: orgId }).distinct('_id');
};

const getTenantExecutionIds = async (orgId) => {
  const workflowIds = await getTenantWorkflowIds(orgId);
  if (workflowIds.length === 0) return [];
  return await WorkflowExecution.find({ workflowId: { $in: workflowIds } }).distinct('_id');
};

exports.createWorkflow = async (req, res) => {
  try {
    const createdBy = requireUserId(req, res);
    if (!createdBy) return;
    const organizationId = requireOrgId(req, res);
    if (!organizationId) return;

    const { name, description, triggerEvent, nodes, edges, isActive } = req.body || {};
    if (typeof name !== 'string' || !name.trim() || typeof triggerEvent !== 'string' || !triggerEvent.trim()) {
      return res.status(400).json({ success: false, error: 'name and triggerEvent are required strings' });
    }

    const workflow = new Workflow({
      name: name.trim(),
      description,
      triggerEvent: triggerEvent.trim(),
      nodes: Array.isArray(nodes) ? nodes : [],
      edges: Array.isArray(edges) ? edges : [],
      isActive: isActive !== undefined ? Boolean(isActive) : false,
      createdBy,
      organizationId
    });

    await workflow.save();
    res.status(201).json({ success: true, data: workflow });
  } catch (error) {
    logger.error('createWorkflow error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getWorkflows = async (req, res) => {
  try {
    const userId = requireUserId(req, res);
    if (!userId) return;
    const organizationId = requireOrgId(req, res);
    if (!organizationId) return;

    const workflows = await Workflow.find({ organizationId });
    res.status(200).json({ success: true, data: workflows });
  } catch (error) {
    logger.error('getWorkflows error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch workflows' });
  }
};

exports.executeWorkflow = async (req, res) => {
  try {
    const userId = requireUserId(req, res);
    if (!userId) return;
    const organizationId = requireOrgId(req, res);
    if (!organizationId) return;

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid workflow ID' });
    }

    const payload = req.body && typeof req.body === 'object' ? req.body : {};
    const execution = await workflowEngine.startWorkflow(id, payload, organizationId);
    res.status(200).json({ success: true, data: execution });
  } catch (error) {
    logger.error('executeWorkflow error:', error);
    const status = /not found/i.test(error.message) ? 404 : 400;
    res.status(status).json({ success: false, error: error.message });
  }
};

exports.getExecutionHistory = async (req, res) => {
  try {
    const userId = requireUserId(req, res);
    if (!userId) return;
    const organizationId = requireOrgId(req, res);
    if (!organizationId) return;

    const workflowIds = await getTenantWorkflowIds(organizationId);
    const executions = await WorkflowExecution.find({ workflowId: { $in: workflowIds } })
      .sort({ createdAt: -1 })
      .populate('workflowId', 'name');
    res.status(200).json({ success: true, data: executions });
  } catch (error) {
    logger.error('getExecutionHistory error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch execution history' });
  }
};

exports.createRule = async (req, res) => {
  try {
    const userId = requireUserId(req, res);
    if (!userId) return;
    const organizationId = requireOrgId(req, res);
    if (!organizationId) return;

    const { name, description, entityType, conditions, action, isActive } = req.body || {};
    const rule = new AutomationRule({
      name,
      description,
      entityType,
      conditions,
      action,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      organizationId
    });
    await rule.save();
    res.status(201).json({ success: true, data: rule });
  } catch (error) {
    logger.error('createRule error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getRules = async (req, res) => {
  try {
    const userId = requireUserId(req, res);
    if (!userId) return;
    const organizationId = requireOrgId(req, res);
    if (!organizationId) return;

    const rules = await AutomationRule.find({ organizationId });
    res.status(200).json({ success: true, data: rules });
  } catch (error) {
    logger.error('getRules error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch rules' });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const userId = requireUserId(req, res);
    if (!userId) return;
    const organizationId = requireOrgId(req, res);
    if (!organizationId) return;

    const workflowIds = await getTenantWorkflowIds(organizationId);
    const scope = { workflowId: { $in: workflowIds } };

    const totalExecutions = await WorkflowExecution.countDocuments(scope);
    const successfulExecutions = await WorkflowExecution.countDocuments({ ...scope, status: 'COMPLETED' });
    const failedExecutions = await WorkflowExecution.countDocuments({ ...scope, status: 'FAILED' });

    const successRate = totalExecutions > 0 ? (successfulExecutions / totalExecutions) * 100 : 0;

    const mostUsed = await WorkflowExecution.aggregate([
      { $match: scope },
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
    logger.error('getAnalytics error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch analytics' });
  }
};

exports.createApproval = async (req, res) => {
  try {
    const userId = requireUserId(req, res);
    if (!userId) return;
    const organizationId = requireOrgId(req, res);
    if (!organizationId) return;

    const {
      workflowExecutionId,
      stepId,
      title,
      description,
      approvers,
      approvalType,
      payload,
      dueDate,
      escalationRules
    } = req.body || {};

    if (!workflowExecutionId || !mongoose.Types.ObjectId.isValid(workflowExecutionId)) {
      return res.status(400).json({ success: false, error: 'Valid workflowExecutionId is required' });
    }
    if (!Array.isArray(approvers) || approvers.length === 0) {
      return res.status(400).json({ success: false, error: 'approvers must be a non-empty array' });
    }

    const executionIds = await getTenantExecutionIds(organizationId);
    if (!executionIds.some(eid => eid.toString() === workflowExecutionId.toString())) {
      return res.status(404).json({ success: false, error: 'Workflow execution not found' });
    }

    const sanitizedApprovers = approvers
      .map(entry => (entry && typeof entry === 'object' ? entry.userId : entry))
      .filter(id => id && mongoose.Types.ObjectId.isValid(id))
      .map(id => ({ userId: id, status: 'PENDING' }));

    if (sanitizedApprovers.length === 0) {
      return res.status(400).json({ success: false, error: 'At least one valid approver userId is required' });
    }

    const request = new ApprovalRequest({
      workflowExecutionId,
      stepId,
      title,
      description,
      requesterId: userId,
      approvers: sanitizedApprovers,
      approvalType: ['ANY', 'ALL', 'SEQUENTIAL'].includes(approvalType) ? approvalType : 'ANY',
      status: 'PENDING',
      payload,
      dueDate,
      escalationRules
    });
    await request.save();
    res.status(201).json({ success: true, data: request });
  } catch (error) {
    logger.error('createApproval error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getApprovals = async (req, res) => {
  try {
    const userId = requireUserId(req, res);
    if (!userId) return;
    const organizationId = requireOrgId(req, res);
    if (!organizationId) return;

    const executionIds = await getTenantExecutionIds(organizationId);
    const approvals = await ApprovalRequest.find({ workflowExecutionId: { $in: executionIds } })
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: approvals });
  } catch (error) {
    logger.error('getApprovals error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch approvals' });
  }
};

exports.processApproval = async (req, res) => {
  try {
    const userId = requireUserId(req, res);
    if (!userId) return;
    const organizationId = requireOrgId(req, res);
    if (!organizationId) return;

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid approval request ID' });
    }

    const { status, comments } = req.body || {};
    if (status !== 'APPROVED' && status !== 'REJECTED') {
      return res.status(400).json({ success: false, error: 'status must be APPROVED or REJECTED' });
    }

    const existing = await ApprovalRequest.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Approval request not found' });
    }

    const executionIds = await getTenantExecutionIds(organizationId);
    if (!executionIds.some(eid => eid.toString() === existing.workflowExecutionId.toString())) {
      return res.status(404).json({ success: false, error: 'Approval request not found' });
    }

    const approval = await approvalEngine.processApproval(
      id,
      userId,
      status,
      comments,
      (execId, stepId, isApproved) => workflowEngine.resumeWorkflowAfterApproval(execId, stepId, isApproved)
    );
    res.status(200).json({ success: true, data: approval });
  } catch (error) {
    logger.error('processApproval error:', error);
    const statusCode = /not an approver/i.test(error.message) ? 403 : /not found/i.test(error.message) ? 404 : 400;
    res.status(statusCode).json({ success: false, error: error.message });
  }
};
