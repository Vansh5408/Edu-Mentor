const mongoose = require('mongoose');

const searchAnalyticsSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  aggregationLevel: { type: String, enum: ['System', 'Organization'], default: 'System' },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' },
  
  totalQueries: { type: Number, default: 0 },
  voiceQueries: { type: Number, default: 0 },
  failedQueries: { type: Number, default: 0 }, 
  avgLatencyMs: { type: Number, default: 0 },
  
  popularTerms: [{
    term: String,
    count: Number
  }],
  
  zeroResultTerms: [{
    term: String,
    count: Number
  }]
}, { timestamps: true });

searchAnalyticsSchema.index({ date: -1, aggregationLevel: 1 });

module.exports = mongoose.models.SearchAnalytics || mongoose.model('SearchAnalytics', searchAnalyticsSchema);
