const mongoose = require('mongoose');

const aiGradingSessionSchema = new mongoose.Schema({
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignmentId: { type: mongoose.Schema.Types.ObjectId, required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  totalToGrade: { type: Number, required: true },
  currentlyGraded: { type: Number, default: 0 },
  
  status: { type: String, enum: ['Queued', 'Processing', 'Completed', 'Failed'], default: 'Queued' },
  
  startedAt: Date,
  completedAt: Date
}, { timestamps: true });

module.exports = mongoose.models.AIGradingSession || mongoose.model('AIGradingSession', aiGradingSessionSchema);
