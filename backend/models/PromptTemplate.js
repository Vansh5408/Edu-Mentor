const mongoose = require('mongoose');

const promptTemplateSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIService', required: true },
  description: { type: String },
  templateString: { type: String, required: true }, 
  systemPrompt: { type: String },
  version: { type: String, default: '1.0.0' },
  status: { type: String, enum: ['Draft', 'Testing', 'Approved', 'Deprecated'], default: 'Draft' },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.models.PromptTemplate || mongoose.model('PromptTemplate', promptTemplateSchema);
