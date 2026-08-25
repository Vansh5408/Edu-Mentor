const mongoose = require('mongoose');

const aiWorkflowSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  
  steps: [{
    order: Number,
    taskType: String,
    promptTemplateId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIPromptTemplate' }
  }],
  
  isActive: { type: Boolean, default: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' }
}, { timestamps: true });

module.exports = mongoose.models.AIWorkflow || mongoose.model('AIWorkflow', aiWorkflowSchema);
