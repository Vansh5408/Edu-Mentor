const mongoose = require('mongoose');

const taskAssignmentSchema = new mongoose.Schema({
  workflowExecutionId: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkflowExecution' },
  stepId: { type: String }, 
  title: { type: String, required: true },
  description: { type: String },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'], default: 'PENDING' },
  dueDate: { type: Date },
  completedAt: { type: Date },
  payload: { type: mongoose.Schema.Types.Mixed }, 
  comments: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    comment: { type: String },
    timestamp: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.models.TaskAssignment || mongoose.model('TaskAssignment', taskAssignmentSchema);
