const mongoose = require('mongoose');

const alertRuleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  
  metricName: { type: String, required: true }, 
  
  condition: {
    operator: { type: String, enum: ['GreaterThan', 'LessThan', 'Equals', 'NotEquals'] },
    threshold: Number,
    durationMinutes: Number 
  },
  
  severity: { type: String, enum: ['Critical', 'Warning', 'Info'] },
  
  notificationChannels: [{ type: String, enum: ['Email', 'Slack', 'PagerDuty', 'Webhook'] }],
  
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.AlertRule || mongoose.model('AlertRule', alertRuleSchema);
