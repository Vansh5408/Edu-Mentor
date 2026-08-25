const mongoose = require('mongoose');

const aiRequestSchema = new mongoose.Schema({
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIService', required: true },
  modelId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIModel' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  promptTemplateId: { type: mongoose.Schema.Types.ObjectId, ref: 'PromptTemplate' },
  
  tokensPrompt: { type: Number, default: 0 },
  tokensCompletion: { type: Number, default: 0 },
  totalTokens: { type: Number, default: 0 },
  estimatedCost: { type: Number, default: 0 },
  
  latencyMs: { type: Number, required: true },
  status: { type: String, enum: ['Success', 'Error', 'Blocked By Safety'], required: true },
  errorMessage: { type: String },
  
  
  requestPayloadSize: { type: Number },
  responsePayloadSize: { type: Number }
}, { timestamps: true });


aiRequestSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });
aiRequestSchema.index({ serviceId: 1, status: 1 });
aiRequestSchema.index({ userId: 1 });

module.exports = mongoose.models.AIRequest || mongoose.model('AIRequest', aiRequestSchema);
