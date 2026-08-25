const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  quizRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  attemptRef: { type: mongoose.Schema.Types.ObjectId, ref: 'QuizAttempt', required: true },
  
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
  rank: { type: Number } 
}, { timestamps: true });

quizResultSchema.index({ studentRef: 1, quizRef: 1 }, { unique: true });

module.exports = mongoose.models.QuizResult || mongoose.model('QuizResult', quizResultSchema);
