const mongoose = require('mongoose');

const webhookEventSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, 
  description: { type: String, required: true },
  category: { type: String }, 
  payloadSchema: { type: mongoose.Schema.Types.Mixed }, 
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.WebhookEvent || mongoose.model('WebhookEvent', webhookEventSchema);
