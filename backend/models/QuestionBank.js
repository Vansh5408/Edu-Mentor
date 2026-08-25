const mongoose = require('mongoose');

const questionBankSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: [
      'single_choice', 'multiple_choice', 'true_false', 'fill_blanks', 
      'match_following', 'assertion_reason', 'short_answer', 
      'long_answer', 'numerical', 'case_study', 'image_based', 
      'diagram_based', 'comprehension'
    ],
    required: true
  },
  content: {
    type: mongoose.Schema.Types.Mixed, 
    required: true
  },
  explanation: {
    type: String
  },
  metadata: {
    subject: String,
    class: String,
    chapter: String,
    lesson: String,
    topic: String,
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'expert'],
      default: 'medium'
    },
    marks: { type: Number, default: 1 },
    negativeMarks: { type: Number, default: 0 },
    estimatedTime: { type: Number, default: 60 }, 
    learningObjective: String,
    bloomLevel: {
      type: String,
      enum: ['remembering', 'understanding', 'applying', 'analyzing', 'evaluating', 'creating']
    },
    language: { type: String, default: 'en' }
  },
  tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'QuestionTag' }],
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'QuestionCategory' },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  version: { type: Number, default: 1 },
  previousVersionId: { type: mongoose.Schema.Types.ObjectId, ref: 'QuestionBank' }
}, { timestamps: true });

module.exports = mongoose.models.QuestionBank || mongoose.model('QuestionBank', questionBankSchema);
