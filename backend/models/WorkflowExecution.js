const mongoose = require('mongoose');

const workflowExecutionSchema = new mongoose.Schema({
  workflowId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workflow', required: true },
  status: { 
    type: String, 
    enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'CANCELLED'], 
    default: 'PENDING' 
  },
  triggerPayload: { type: mongoose.Schema.Types.Mixed, default: {} },
  currentStepId: { type: String }, 
  executionLogs: [{
    stepId: { type: String },
    action: { type: String },
    status: { type: String, enum: ['SUCCESS', 'ERROR', 'WAITING'] },
    message: { type: String },
    timestamp: { type: Date, default: Date.now }
  }],
  stateData: { type: mongoose.Schema.Types.Mixed, default: {} }, 
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.models.WorkflowExecution || mongoose.model('WorkflowExecution', workflowExecutionSchema);
