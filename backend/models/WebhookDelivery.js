const mongoose = require('mongoose');

const webhookDeliverySchema = new mongoose.Schema({
  webhookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Webhook', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  event: { type: String, required: true },
  payload: { type: mongoose.Schema.Types.Mixed },
  
  statusCode: { type: Number },
  responseBody: String,
  
  status: { type: String, enum: ['Success', 'Failed', 'Pending'], required: true },
  
  attemptNumber: { type: Number, default: 1 },
  nextRetryAt: Date,
  
  durationMs: Number
}, { timestamps: true });

module.exports = mongoose.models.WebhookDelivery || mongoose.model('WebhookDelivery', webhookDeliverySchema);
