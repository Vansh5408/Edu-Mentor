const mongoose = require('mongoose');

const examTemplateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  type: { type: String, required: true },
  defaultInstructions: String,
  config: {
    timeLimit: Number,
    randomizeQuestions: Boolean,
    randomizeSections: Boolean,
    calculatorPermission: Boolean
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' }
}, { timestamps: true });

module.exports = mongoose.models.ExamTemplate || mongoose.model('ExamTemplate', examTemplateSchema);
