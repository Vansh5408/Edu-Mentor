const mongoose = require('mongoose');

const examResultSchema = new mongoose.Schema({
  attemptId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExamAttempt', required: true },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },

  totalMarks: { type: Number, required: true },
  marksObtained: { type: Number, required: true },
  percentage: { type: Number, required: true },
  isPass: { type: Boolean, required: true },

  totalQuestions: Number,
  attemptedQuestions: Number,
  correctAnswers: Number,
  wrongAnswers: Number,

  sectionScores: [{
    sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExamSection' },
    marksObtained: Number,
    totalMarks: Number
  }],
  topicScores: [{
    topic: String,
    marksObtained: Number,
    totalMarks: Number
  }],
  difficultyAnalysis: {
    easy: { correct: Number, total: Number },
    medium: { correct: Number, total: Number },
    hard: { correct: Number, total: Number }
  },
  bloomTaxonomyAnalysis: mongoose.Schema.Types.Mixed,

  insights: {
    strongTopics: [String],
    weakTopics: [String],
    recommendations: [String]
  }
}, { timestamps: true });

examResultSchema.index({ studentId: 1, examId: 1, createdAt: -1 });
examResultSchema.index({ studentId: 1, createdAt: -1 });
examResultSchema.index({ examId: 1, percentage: -1 });

module.exports = mongoose.models.ExamResult || mongoose.model('ExamResult', examResultSchema);
