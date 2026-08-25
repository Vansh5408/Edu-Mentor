const mongoose = require('mongoose');

const aiTaskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  taskType: { type: String, required: true }, 
  status: { type: String, enum: ['queued', 'processing', 'completed', 'failed'], default: 'queued' },
  
  inputPayload: { type: mongoose.Schema.Types.Mixed }, 
  outputResult: { type: mongoose.Schema.Types.Mixed }, 
  
  errorMessage: String,
  
  startedAt: Date,
  completedAt: Date
}, { timestamps: true });

module.exports = mongoose.models.AITask || mongoose.model('AITask', aiTaskSchema);
