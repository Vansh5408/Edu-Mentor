const mongoose = require('mongoose');

const approvalRequestSchema = new mongoose.Schema({
  workflowExecutionId: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkflowExecution', required: true },
  stepId: { type: String, required: true }, 
  title: { type: String, required: true },
  description: { type: String },
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvers: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
    comments: { type: String },
    actionDate: { type: Date }
  }],
  approvalType: { type: String, enum: ['ANY', 'ALL', 'SEQUENTIAL'], default: 'ANY' },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED', 'ESCALATED', 'CANCELLED'], default: 'PENDING' },
  payload: { type: mongoose.Schema.Types.Mixed }, 
  dueDate: { type: Date },
  escalationRules: {
    escalateAfterDays: { type: Number },
    escalateTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }
}, { timestamps: true });

module.exports = mongoose.models.ApprovalRequest || mongoose.model('ApprovalRequest', approvalRequestSchema);
