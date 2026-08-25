const mongoose = require('mongoose');

const aiModelSchema = new mongoose.Schema({
  name: { type: String, required: true }, 
  provider: { type: String, required: true }, 
  version: { type: String, required: true },
  status: { type: String, enum: ['Active', 'Deprecated', 'Testing', 'Retired'], default: 'Active' },
  capabilities: [{ type: String }], 
  costPer1kTokensPrompt: { type: Number, default: 0 },
  costPer1kTokensCompletion: { type: Number, default: 0 },
  contextWindowSize: { type: Number },
  metadata: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

module.exports = mongoose.models.AIModel || mongoose.model('AIModel', aiModelSchema);
