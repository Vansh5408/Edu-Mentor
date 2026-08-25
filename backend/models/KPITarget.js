const mongoose = require('mongoose');

const kpiTargetSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  metricId: { type: mongoose.Schema.Types.ObjectId, ref: 'BusinessMetric', required: true },
  
  targetValue: { type: Number, required: true },
  period: { type: String, enum: ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly'], required: true },
  
  startDate: Date,
  endDate: Date,
  
  notifyOnBreach: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.models.KPITarget || mongoose.model('KPITarget', kpiTargetSchema);
