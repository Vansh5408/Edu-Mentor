const mongoose = require('mongoose');

const workflowQueueSchema = new mongoose.Schema({
  workflowExecutionId: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkflowExecution', required: true },
  stepId: { type: String, required: true }, 
  payload: { type: mongoose.Schema.Types.Mixed },
  status: { type: String, enum: ['PENDING', 'PROCESSING', 'FAILED', 'COMPLETED'], default: 'PENDING' },
  attempts: { type: Number, default: 0 },
  maxAttempts: { type: Number, default: 3 },
  runAt: { type: Date, default: Date.now }, 
  error: { type: String }
}, { timestamps: true });


workflowQueueSchema.index({ status: 1, runAt: 1 });

module.exports = mongoose.models.WorkflowQueue || mongoose.model('WorkflowQueue', workflowQueueSchema);
