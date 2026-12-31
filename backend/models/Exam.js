const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: String,
  board: {
    type: String,
    enum: ['CBSE', 'ICSE', 'State', 'General'],
    default: 'CBSE'
  },
  classLevel: { type: String, trim: true },
  subject: { type: String, trim: true },
  type: {
    type: String,
    enum: ['practice', 'mock', 'school_exam', 'coaching_exam', 'competitive', 'adaptive'],
    required: true
  },
  instructions: String,
  startDate: Date,
  endDate: Date,
  timeLimit: { type: Number },
  attemptsAllowed: { type: Number, default: 1 },
  isAdaptive: { type: Boolean, default: false },

  randomizeQuestions: { type: Boolean, default: false },
  randomizeSections: { type: Boolean, default: false },
  autoSubmit: { type: Boolean, default: true },
  passwordProtected: { type: String, default: null },
  calculatorPermission: { type: Boolean, default: false },
  openBookMode: { type: Boolean, default: false },

  passingPercentage: { type: Number, default: 40 },
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExamTemplate' },
  questionPoolSize: { type: Number },
  blueprintId: { type: mongoose.Schema.Types.ObjectId, ref: 'Blueprint' },

  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' }
}, { timestamps: true });

examSchema.index({ board: 1, classLevel: 1, subject: 1, status: 1 });
examSchema.index({ status: 1, type: 1, createdAt: -1 });
examSchema.index({ createdBy: 1, createdAt: -1 });

module.exports = mongoose.models.Exam || mongoose.model('Exam', examSchema);
