const mongoose = require('mongoose');

const workflowTemplateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  category: { type: String }, 
  triggerEvent: { type: String },
  nodes: [{ type: mongoose.Schema.Types.Mixed }], 
  edges: [{ type: mongoose.Schema.Types.Mixed }], 
  isSystem: { type: Boolean, default: false } 
}, { timestamps: true });

module.exports = mongoose.models.WorkflowTemplate || mongoose.model('WorkflowTemplate', workflowTemplateSchema);
