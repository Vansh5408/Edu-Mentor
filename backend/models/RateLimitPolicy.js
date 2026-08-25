const mongoose = require('mongoose');

const rateLimitPolicySchema = new mongoose.Schema({
  name: { type: String, required: true }, 
  
  maxRequests: { type: Number, required: true }, 
  windowMs: { type: Number, required: true }, 
  
  appliesTo: { type: String, enum: ['Global', 'Tenant', 'Key'], default: 'Key' },
  targetId: mongoose.Schema.Types.ObjectId, 
  
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.RateLimitPolicy || mongoose.model('RateLimitPolicy', rateLimitPolicySchema);
