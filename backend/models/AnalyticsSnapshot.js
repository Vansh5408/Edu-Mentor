const mongoose = require('mongoose');

const analyticsSnapshotSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  type: { type: String, enum: ['Daily', 'Weekly', 'Monthly'], required: true },
  date: { type: Date, required: true }, 
  
  metrics: {
    activeUsers: Number,
    newSignups: Number,
    revenue: Number,
    courseCompletions: Number,
    averageQuizScore: Number,
    aiRequests: Number
  },
  
  dimensions: { type: mongoose.Schema.Types.Mixed }, 
  
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'WarehouseJob' }
}, { timestamps: true });


analyticsSnapshotSchema.index({ tenantId: 1, type: 1, date: 1 }, { unique: true });

module.exports = mongoose.models.AnalyticsSnapshot || mongoose.model('AnalyticsSnapshot', analyticsSnapshotSchema);
