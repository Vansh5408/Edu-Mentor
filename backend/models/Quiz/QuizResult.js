const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  quizRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', default: null },
  attemptRef: { type: mongoose.Schema.Types.ObjectId, ref: 'QuizAttempt', required: true },

  board: { type: String },
  classLevel: { type: String },
  subject: { type: String },
  chapter: { type: String },

  totalQuestions: { type: Number, required: true },
  correctAnswers: { type: Number, required: true },
  wrongAnswers: { type: Number, required: true },
  skipped: { type: Number, required: true },

  marks: { type: Number, required: true },
  maximumMarks: { type: Number, required: true },
  percentage: { type: Number, required: true },

  timeTaken: { type: Number, required: true },
  accuracy: { type: Number, required: true },

  passed: { type: Boolean, required: true },
  rank: { type: Number },
  topicBreakdown: [{
    chapter: String,
    subject: String,
    difficulty: String,
    total: Number,
    correct: Number,
    wrong: Number,
    skipped: Number,
    accuracy: Number
  }]
}, { timestamps: true });

quizResultSchema.index({ studentRef: 1, attemptRef: 1 }, { unique: true });
quizResultSchema.index(
  { studentRef: 1, quizRef: 1 },
  { unique: true, partialFilterExpression: { quizRef: { $type: 'objectId' } } }
);
quizResultSchema.index({ studentRef: 1, createdAt: -1 });
quizResultSchema.index({ quizRef: 1, percentage: -1 });

module.exports = mongoose.models.QuizResult || mongoose.model('QuizResult', quizResultSchema);
