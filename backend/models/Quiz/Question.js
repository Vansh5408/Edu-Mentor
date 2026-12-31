const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true },
  isCorrect: { type: Boolean, default: false }
});

const questionSchema = new mongoose.Schema({
  quizRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
  questionBankRef: { type: mongoose.Schema.Types.ObjectId, ref: 'QuestionBank' },

  // Curriculum classification for dynamic board/class/subject/chapter test generation
  board: {
    type: String,
    enum: ['CBSE', 'ICSE', 'State', 'General'],
    default: 'CBSE',
    trim: true
  },
  classLevel: { type: String, trim: true, default: '10' },
  subject: { type: String, trim: true, default: 'General' },
  chapter: { type: String, trim: true, default: 'General' },
  topic: { type: String, trim: true },

  courseRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  classRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
  subjectRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
  chapterRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter' },

  questionText: { type: String, required: true, trim: true },
  questionType: {
    type: String,
    enum: ['Single Correct MCQ', 'Multiple Correct MCQ', 'True / False', 'Assertion Reason'],
    default: 'Single Correct MCQ'
  },

  options: {
    type: [optionSchema],
    validate: {
      validator(arr) {
        return Array.isArray(arr) && arr.length >= 2;
      },
      message: 'A question must have at least 2 options'
    }
  },
  correctAnswer: { type: String, trim: true },
  explanation: { type: String, trim: true },

  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  marks: { type: Number, default: 1, min: 0 },
  negativeMarks: { type: Number, default: 0, min: 0 },
  estimatedTime: { type: Number, default: 60, min: 5 },
  tags: [{ type: String, trim: true }],
  image: { type: String, trim: true },
  order: { type: Number, default: 0 },

  createdBy: { type: mongoose.Schema.Types.ObjectId },
  createdByRole: { type: String, enum: ['Teacher', 'Admin', 'Student'], default: 'Teacher' },

  isActive: { type: Boolean, default: true },
  status: { type: String, enum: ['Draft', 'Active', 'Archived'], default: 'Active' }
}, { timestamps: true });

questionSchema.pre('validate', function normalizeFields() {
  if (typeof this.board === 'string') {
    const upper = this.board.trim().toUpperCase();
    if (upper === 'CBSE' || upper === 'ICSE') this.board = upper;
    else if (upper === 'STATE') this.board = 'State';
    else if (upper === 'GENERAL') this.board = 'General';
  }
  if (typeof this.difficulty === 'string') {
    const lower = this.difficulty.trim().toLowerCase();
    if (lower === 'easy') this.difficulty = 'Easy';
    else if (lower === 'medium') this.difficulty = 'Medium';
    else if (lower === 'hard') this.difficulty = 'Hard';
  }
  if (this.classLevel !== undefined && this.classLevel !== null) {
    this.classLevel = String(this.classLevel).replace(/^class\s*/i, '').trim();
  }
  if (!this.correctAnswer && Array.isArray(this.options)) {
    const correctOpt = this.options.find(o => o.isCorrect);
    if (correctOpt) this.correctAnswer = correctOpt.text;
  }
  this.isActive = this.status === 'Active';
});

// Compound indexes for dynamic test generation & curriculum queries
questionSchema.index({ board: 1, classLevel: 1, subject: 1, chapter: 1, difficulty: 1 });
questionSchema.index({ chapterRef: 1, difficulty: 1, isActive: 1 });
questionSchema.index({ board: 1, subject: 1, isActive: 1 });
questionSchema.index({ quizRef: 1, order: 1 });
questionSchema.index({ questionBankRef: 1 });
questionSchema.index({ createdBy: 1, createdAt: -1 });

module.exports = mongoose.models.Question || mongoose.model('Question', questionSchema);
