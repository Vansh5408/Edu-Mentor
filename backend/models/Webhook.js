const mongoose = require('mongoose');

const webhookSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  name: { type: String, required: true },
  targetUrl: { type: String, required: true },
  
  secret: { type: String, required: true, select: false }, 
  
  events: [{ type: String, required: true }], 
  
  isActive: { type: Boolean, default: true },
  
  retryCount: { type: Number, default: 3 }
}, { timestamps: true });

module.exports = mongoose.models.Webhook || mongoose.model('Webhook', webhookSchema);
