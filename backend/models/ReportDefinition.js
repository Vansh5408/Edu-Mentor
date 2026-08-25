const mongoose = require('mongoose');

const reportDefinitionSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  name: { type: String, required: true },
  description: String,
  
  metricIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'BusinessMetric' }],
  
  filters: { type: mongoose.Schema.Types.Mixed }, 
  
  schedule: {
    frequency: { type: String, enum: ['None', 'Daily', 'Weekly', 'Monthly'], default: 'None' },
    emailRecipients: [String]
  },
  
  format: { type: String, enum: ['CSV', 'JSON', 'PDF'], default: 'CSV' }
}, { timestamps: true });

module.exports = mongoose.models.ReportDefinition || mongoose.model('ReportDefinition', reportDefinitionSchema);
