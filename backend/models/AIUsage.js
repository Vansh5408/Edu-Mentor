const mongoose = require('mongoose');

const aiUsageSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  date: { type: Date, required: true }, 
  
  totalTokens: { type: Number, default: 0 },
  promptTokens: { type: Number, default: 0 },
  completionTokens: { type: Number, default: 0 },
  
  provider: { type: String, required: true } 
}, { timestamps: true });

aiUsageSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.models.AIUsage || mongoose.model('AIUsage', aiUsageSchema);
