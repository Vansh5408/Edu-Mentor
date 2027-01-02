const ApprovalRequest = require('../models/ApprovalRequest');

class ApprovalEngine {
  constructor() {
    this._resumeHandler = null;
  }

  setResumeHandler(handler) {
    this._resumeHandler = typeof handler === 'function' ? handler : null;
  }

  async createApprovalRequest(execution, node) {
    if (!execution || !execution._id || !node || !node.id) {
      throw new Error('Execution and approval node are required');
    }
    const { approvers, approvalType, title, description, escalateAfterDays } = node.data || {};
    if (!Array.isArray(approvers) || approvers.length === 0) {
      throw new Error('Approval node must specify at least one approver');
    }

    const validApprovers = approvers
      .filter(Boolean)
      .map(id => ({ userId: id, status: 'PENDING' }));
    if (validApprovers.length === 0) {
      throw new Error('Approval node must specify at least one valid approver');
    }

    const request = new ApprovalRequest({
      workflowExecutionId: execution._id,
      stepId: node.id,
      title: title || 'Approval Required',
      description: description || '',
      approvers: validApprovers,
      approvalType: ['ANY', 'ALL', 'SEQUENTIAL'].includes(approvalType) ? approvalType : 'ANY',
      payload: execution.stateData,
      status: 'PENDING',
      escalationRules: escalateAfterDays ? { escalateAfterDays } : undefined
    });

    await request.save();
    return request;
  }

  async processApproval(requestId, userId, status, comments, onResolved = null) {
    if (!userId) {
      throw new Error('Approver userId is required');
    }
    if (status !== 'APPROVED' && status !== 'REJECTED') {
      throw new Error('Approval status must be APPROVED or REJECTED');
    }

    const request = await ApprovalRequest.findById(requestId);
    if (!request || request.status !== 'PENDING') {
      throw new Error('Approval request not found or not pending');
    }

    const approvers = Array.isArray(request.approvers) ? request.approvers : [];
    const approver = approvers.find(a => a && a.userId && a.userId.toString() === userId.toString());
    if (!approver) {
      throw new Error('User is not an approver for this request');
    }
    if (approver.status !== 'PENDING') {
      throw new Error('Approver has already responded to this request');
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
      const allApproved = approvers.every(a => a && a.status === 'APPROVED');
      const anyRejected = approvers.some(a => a && a.status === 'REJECTED');
      if (allApproved) isApproved = true;
      if (anyRejected) isRejected = true;
    } else if (request.approvalType === 'SEQUENTIAL') {
      if (status === 'REJECTED') isRejected = true;
      else if (approvers.every(a => a && a.status === 'APPROVED')) isApproved = true;
    }

    if (isApproved) {
      request.status = 'APPROVED';
    } else if (isRejected) {
      request.status = 'REJECTED';
    }

    await request.save();

    if (isApproved || isRejected) {
      const resumeFn = typeof onResolved === 'function' ? onResolved : this._resumeHandler;
      if (resumeFn) {
        await resumeFn(request.workflowExecutionId, request.stepId, isApproved);
      }
    }

    return request;
  }
}

module.exports = new ApprovalEngine();
