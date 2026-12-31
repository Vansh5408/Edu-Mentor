const mongoose = require('mongoose');

const topicBreakdownSchema = new mongoose.Schema({
  chapter: { type: String },
  subject: { type: String },
  difficulty: { type: String },
  total: { type: Number, default: 0 },
  correct: { type: Number, default: 0 },
  wrong: { type: Number, default: 0 },
  skipped: { type: Number, default: 0 },
  accuracy: { type: Number, default: 0 }
}, { _id: false });

const quizAttemptSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  quizRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', default: null },

  // Dynamic test metadata (populated for randomized dynamic tests & snapshotted for quizzes)
  isDynamic: { type: Boolean, default: false },
  title: { type: String, trim: true },
  board: { type: String, enum: ['CBSE', 'ICSE', 'State', 'General'], default: 'CBSE' },
  classLevel: { type: String, trim: true },
  subject: { type: String, trim: true },
  chapter: { type: String, trim: true },
  difficulty: { type: String, trim: true },

  // Fixed sampled question set for this attempt (guarantees consistent resume & scoring)
  questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],

  answers: { type: Map, of: [String], default: {} },

  visitedQuestions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  skippedQuestions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  markedForReview: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],

  currentQuestionIndex: { type: Number, default: 0 },
  duration: { type: Number, default: 30 }, // minutes
  remainingTime: { type: Number, required: true }, // seconds
  negativeMarking: { type: Boolean, default: false },
  negativeMarksPerQuestion: { type: Number, default: 0 },
  passingMarks: { type: Number, default: 0 },
  maximumMarks: { type: Number, default: 0 },

  startedAt: { type: Date, default: Date.now },
  submittedAt: { type: Date },

  // Computed server-side score summary after submission
  totalQuestions: { type: Number, default: 0 },
  correctAnswers: { type: Number, default: 0 },
  wrongAnswers: { type: Number, default: 0 },
  skipped: { type: Number, default: 0 },
  marks: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  accuracy: { type: Number, default: 0 },
  timeTaken: { type: Number, default: 0 },
  passed: { type: Boolean, default: false },
  topicBreakdown: [topicBreakdownSchema],
  difficultyBreakdown: [topicBreakdownSchema],

  status: {
    type: String,
    enum: ['In Progress', 'Submitted', 'Auto-Submitted', 'Abandoned'],
    default: 'In Progress'
  }
}, { timestamps: true });

quizAttemptSchema.index({ studentRef: 1, createdAt: -1 });
quizAttemptSchema.index({ studentRef: 1, quizRef: 1, createdAt: -1 });
quizAttemptSchema.index({ quizRef: 1, status: 1 });
quizAttemptSchema.index({ board: 1, subject: 1, status: 1, createdAt: -1 });

module.exports = mongoose.models.QuizAttempt || mongoose.model('QuizAttempt', quizAttemptSchema);
