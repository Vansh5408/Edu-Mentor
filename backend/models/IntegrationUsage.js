const mongoose = require('mongoose');

const integrationUsageSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  integrationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Integration' }, 
  developerApplicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'DeveloperApplication' }, 
  pluginId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plugin' }, 
  
  date: { type: Date, required: true }, 
  
  apiRequests: { type: Number, default: 0 },
  failedApiRequests: { type: Number, default: 0 },
  
  webhookDeliveries: { type: Number, default: 0 },
  failedWebhookDeliveries: { type: Number, default: 0 },
  
  dataTransferredBytes: { type: Number, default: 0 },
  
  metrics: { type: mongoose.Schema.Types.Mixed } 
}, { timestamps: true });


integrationUsageSchema.index({ tenantId: 1, date: 1 });
integrationUsageSchema.index({ integrationId: 1, date: 1 });
integrationUsageSchema.index({ developerApplicationId: 1, date: 1 });

module.exports = mongoose.models.IntegrationUsage || mongoose.model('IntegrationUsage', integrationUsageSchema);
