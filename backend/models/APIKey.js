const mongoose = require('mongoose');
const crypto = require('crypto');

const apiKeySchema = new mongoose.Schema({
  name: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  keyHash: { type: String, required: true, unique: true }, 
  prefix: { type: String, required: true }, 
  
  scopes: [{ type: String }], 
  
  expiresAt: { type: Date },
  lastUsedAt: { type: Date },
  
  status: { type: String, enum: ['Active', 'Revoked'], default: 'Active' },
  
  
  totalRequests: { type: Number, default: 0 }
}, { timestamps: true });

apiKeySchema.index({ userId: 1, status: 1 });

module.exports = mongoose.models.APIKey || mongoose.model('APIKey', apiKeySchema);
