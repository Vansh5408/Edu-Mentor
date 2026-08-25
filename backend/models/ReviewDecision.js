const mongoose = require('mongoose');

const reviewDecisionSchema = new mongoose.Schema({
  reportId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExamAuditReport', required: true },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  decision: {
    type: String,
    enum: ['approved', 'flagged_for_interview', 'invalidated', 'warning_issued'],
    required: true
  },
  
  notes: String
}, { timestamps: true });

module.exports = mongoose.models.ReviewDecision || mongoose.model('ReviewDecision', reviewDecisionSchema);
