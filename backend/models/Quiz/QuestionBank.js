const mongoose = require('mongoose');

const questionBankSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String },
  teacherRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  subjectRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
  tags: [{ type: String }],
  status: { type: String, enum: ['Active', 'Archived'], default: 'Active' }
}, { timestamps: true });

questionBankSchema.index({ teacherRef: 1 });

module.exports = mongoose.models.QuestionBank || mongoose.model('QuestionBank', questionBankSchema);
