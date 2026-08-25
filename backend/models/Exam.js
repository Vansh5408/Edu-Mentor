const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: String,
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

module.exports = mongoose.models.Exam || mongoose.model('Exam', examSchema);
