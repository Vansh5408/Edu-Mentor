const mongoose = require('mongoose');

const alertNotificationSchema = new mongoose.Schema({
  ruleId: { type: mongoose.Schema.Types.ObjectId, ref: 'AlertRule', required: true },
  
  triggeredAt: { type: Date, default: Date.now },
  metricValueAtTrigger: Number,
  
  status: { type: String, enum: ['Active', 'Acknowledged', 'Resolved'], default: 'Active' },
  acknowledgedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  resolvedAt: Date
}, { timestamps: true });

module.exports = mongoose.models.AlertNotification || mongoose.model('AlertNotification', alertNotificationSchema);
