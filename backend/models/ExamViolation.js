const mongoose = require('mongoose');

const examViolationSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExamSession', required: true },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  violationType: {
    type: String,
    enum: [
      'tab_switch_limit_exceeded',
      'prolonged_disconnect',
      'fullscreen_compliance_failure',
      'suspicious_activity',
      'media_stream_tampering'
    ],
    required: true
  },
  
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  
  description: String,
  timestamp: { type: Date, default: Date.now },
  
  
  relatedEvents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ProctoringEvent' }]
  
}, { timestamps: true });

module.exports = mongoose.models.ExamViolation || mongoose.model('ExamViolation', examViolationSchema);
