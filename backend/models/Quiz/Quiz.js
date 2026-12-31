const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },

  // Curriculum metadata (allows standalone board/chapter quizzes as well as course-linked quizzes)
  board: {
    type: String,
    enum: ['CBSE', 'ICSE', 'State', 'General'],
    default: 'CBSE'
  },
  classLevel: { type: String, trim: true },
  subject: { type: String, trim: true },
  chapter: { type: String, trim: true },

  courseRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  chapterRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter' },
  topicRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
  lessonRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' },

  // Optional references to shared Question Bank documents
  questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],

  duration: { type: Number, required: true, min: 1 }, // minutes
  passingMarks: { type: Number, required: true, min: 0 },
  maximumMarks: { type: Number, required: true, min: 1 },
  negativeMarking: { type: Boolean, default: false },
  negativeMarksPerQuestion: { type: Number, default: 0, min: 0 },

  shuffleQuestions: { type: Boolean, default: false },
  shuffleOptions: { type: Boolean, default: false },
  randomQuestionCount: { type: Number, default: 0, min: 0 },
  isDynamic: { type: Boolean, default: false },

  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  instructions: { type: String },

  availableFrom: { type: Date },
  availableUntil: { type: Date },

  createdBy: { type: mongoose.Schema.Types.ObjectId, required: true },
  createdByRole: { type: String, enum: ['Teacher', 'Admin'], default: 'Teacher' },
  published: { type: Boolean, default: false },
  isPublished: { type: Boolean, default: false },
  status: { type: String, enum: ['Draft', 'Active', 'Closed'], default: 'Draft' }
}, { timestamps: true });

quizSchema.pre('validate', function syncPublishFlags() {
  if (typeof this.difficulty === 'string') {
    const lower = this.difficulty.trim().toLowerCase();
    if (lower === 'easy') this.difficulty = 'Easy';
    else if (lower === 'medium') this.difficulty = 'Medium';
    else if (lower === 'hard') this.difficulty = 'Hard';
  }
  if (this.isModified('isPublished') && !this.isModified('published')) {
    this.published = this.isPublished;
  } else {
    this.isPublished = Boolean(this.published);
  }
  if (this.published && this.status === 'Draft') {
    this.status = 'Active';
  }
  if (!this.published && this.status === 'Active') {
    this.published = true;
    this.isPublished = true;
  }
});

quizSchema.index({ board: 1, classLevel: 1, subject: 1, chapter: 1, isPublished: 1 });
quizSchema.index({ courseRef: 1, published: 1, status: 1 });
quizSchema.index({ createdBy: 1, createdAt: -1 });

module.exports = mongoose.models.Quiz || mongoose.model('Quiz', quizSchema);
