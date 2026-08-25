const ApprovalRequest = require('../models/ApprovalRequest');



class ApprovalEngine {
  async createApprovalRequest(execution, node) {
    const { approvers, approvalType, title, description, escalateAfterDays } = node.data;

    const request = new ApprovalRequest({
      workflowExecutionId: execution._id,
      stepId: node.id,
      title: title || 'Approval Required',
      description: description || '',
      approvers: approvers.map(id => ({ userId: id, status: 'PENDING' })),
      approvalType: approvalType || 'ANY',
      payload: execution.stateData,
      status: 'PENDING',
      escalationRules: escalateAfterDays ? { escalateAfterDays } : undefined
    });

    await request.save();
    return request;
  }

  async processApproval(requestId, userId, status, comments) {
    const request = await ApprovalRequest.findById(requestId);
    if (!request || request.status !== 'PENDING') {
      throw new Error('Approval request not found or not pending');
    }

    const approver = request.approvers.find(a => a.userId.toString() === userId.toString());
    if (!approver) {
      throw new Error('User is not an approver for this request');
    }

    approver.status = status;
    approver.comments = comments;
    approver.actionDate = new Date();

    let isApproved = false;
    let isRejected = false;

    if (request.approvalType === 'ANY') {
      if (status === 'APPROVED') isApproved = true;
      if (status === 'REJECTED') isRejected = true; 
    } else if (request.approvalType === 'ALL') {
      const allApproved = request.approvers.every(a => a.status === 'APPROVED');
      const anyRejected = request.approvers.some(a => a.status === 'REJECTED');
      if (allApproved) isApproved = true;
      if (anyRejected) isRejected = true;
    }

    if (isApproved) {
      request.status = 'APPROVED';
    } else if (isRejected) {
      request.status = 'REJECTED';
    }

    await request.save();

    if (isApproved || isRejected) {
      
      const workflowEngine = require('./workflowEngine'); 
      await workflowEngine.resumeWorkflowAfterApproval(request.workflowExecutionId, request.stepId, isApproved);
    }

    return request;
  }
}

module.exports = new ApprovalEngine();
