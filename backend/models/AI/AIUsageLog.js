const mongoose = require('mongoose');

const aiUsageLogSchema = new mongoose.Schema({
  userRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  endpoint: { type: String, required: true },
  provider: { type: String, required: true }, 
  model: { type: String, required: true },
  
  promptTokens: { type: Number, default: 0 },
  completionTokens: { type: Number, default: 0 },
  totalTokens: { type: Number, default: 0 },
  
  durationMs: { type: Number },
  
  timestamp: { type: Date, default: Date.now }
});

aiUsageLogSchema.index({ userRef: 1, timestamp: -1 });

module.exports = mongoose.models.AIUsageLog || mongoose.model('AIUsageLog', aiUsageLogSchema);
