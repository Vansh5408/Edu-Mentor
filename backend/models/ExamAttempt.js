const mongoose = require('mongoose');

const examAttemptSchema = new mongoose.Schema({
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },

  status: {
    type: String,
    enum: ['started', 'in_progress', 'submitted', 'abandoned', 'auto_submitted'],
    default: 'started'
  },

  startTime: { type: Date, default: Date.now },
  endTime: Date,
  timeSpent: { type: Number, default: 0 },

  responses: [{
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'QuestionBank' },
    sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExamSection' },
    answer: mongoose.Schema.Types.Mixed,
    timeSpentOnQuestion: Number,
    isCorrect: Boolean,
    marksAwarded: Number
  }],

  currentSkillEstimate: { type: Number, default: 0 },

  securityFlags: {
    tabSwitchCount: { type: Number, default: 0 },
    focusLostCount: { type: Number, default: 0 },
    ipAddress: String,
    userAgent: String
  }
}, { timestamps: true });

examAttemptSchema.index({ studentId: 1, examId: 1, createdAt: -1 });
examAttemptSchema.index({ studentId: 1, createdAt: -1 });
examAttemptSchema.index({ examId: 1, status: 1 });

module.exports = mongoose.models.ExamAttempt || mongoose.model('ExamAttempt', examAttemptSchema);
