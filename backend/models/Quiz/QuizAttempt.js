const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  quizRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  
  
  
  answers: { type: Map, of: [String], default: {} },
  
  visitedQuestions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  skippedQuestions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  markedForReview: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  
  currentQuestionIndex: { type: Number, default: 0 },
  remainingTime: { type: Number, required: true }, 
  
  startedAt: { type: Date, default: Date.now },
  submittedAt: { type: Date },
  
  status: { type: String, enum: ['In Progress', 'Submitted', 'Auto-Submitted', 'Abandoned'], default: 'In Progress' }
}, { timestamps: true });

quizAttemptSchema.index({ studentRef: 1, quizRef: 1 });

module.exports = mongoose.models.QuizAttempt || mongoose.model('QuizAttempt', quizAttemptSchema);
