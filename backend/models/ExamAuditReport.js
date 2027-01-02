const mongoose = require('mongoose');

const examAuditReportSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExamSession', required: true, unique: true },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  attemptId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExamAttempt', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  summary: {
    totalViolations: { type: Number, default: 0 },
    criticalViolations: { type: Number, default: 0 },
    tabSwitches: { type: Number, default: 0 },
    totalDisconnectTime: { type: Number, default: 0 },
    trustScore: { type: Number, default: 100 } 
  },
  
  status: {
    type: String,
    enum: ['clean', 'flagged', 'auto_submitted', 'invalidated_by_system'],
    default: 'clean'
  },

  generatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.models.ExamAuditReport || mongoose.model('ExamAuditReport', examAuditReportSchema);
