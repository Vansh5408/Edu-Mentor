const mongoose = require('mongoose');

const promptTemplateSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, 
  description: { type: String },
  
  templateText: { type: String, required: true }, 
  
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.PromptTemplate || mongoose.model('PromptTemplate', promptTemplateSchema);
