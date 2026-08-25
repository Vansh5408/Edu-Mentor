const mongoose = require('mongoose');

const slaMetricSchema = new mongoose.Schema({
  serviceName: { type: String, required: true, index: true },
  
  targetAvailabilityPercent: { type: Number, default: 99.9 },
  actualAvailabilityPercent: { type: Number, required: true },
  
  targetResponseTimeMs: { type: Number, default: 200 },
  actualP95ResponseTimeMs: { type: Number },
  actualP99ResponseTimeMs: { type: Number },
  
  measurementPeriodStart: { type: Date, required: true },
  measurementPeriodEnd: { type: Date, required: true },
  
  isBreached: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.models.SLAMetric || mongoose.model('SLAMetric', slaMetricSchema);
