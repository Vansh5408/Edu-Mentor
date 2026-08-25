const mongoose = require('mongoose');

const aiUsageMetricSchema = new mongoose.Schema({
  date: { type: Date, required: true }, 
  aggregationLevel: { type: String, enum: ['System', 'Department', 'User'], required: true },
  entityId: { type: String }, 
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIService' },
  
  totalRequests: { type: Number, default: 0 },
  successfulRequests: { type: Number, default: 0 },
  failedRequests: { type: Number, default: 0 },
  
  totalTokens: { type: Number, default: 0 },
  totalCost: { type: Number, default: 0 },
  averageLatencyMs: { type: Number, default: 0 }
}, { timestamps: true });

aiUsageMetricSchema.index({ date: -1, aggregationLevel: 1, entityId: 1 });

module.exports = mongoose.models.AIUsageMetric || mongoose.model('AIUsageMetric', aiUsageMetricSchema);
