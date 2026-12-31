const mongoose = require('mongoose');

const oAuthConnectionSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, 
  
  developerApplicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'DeveloperApplication', required: true },
  
  accessToken: { type: String, required: true, select: false },
  refreshToken: { type: String, select: false },
  expiresAt: { type: Date },
  
  scopes: [{ type: String }],
  
  status: { type: String, enum: ['Active', 'Revoked', 'Expired'], default: 'Active' },
  
  lastUsedAt: { type: Date }
}, { timestamps: true });


oAuthConnectionSchema.index({ userId: 1, developerApplicationId: 1, status: 1 });

module.exports = mongoose.models.OAuthConnection || mongoose.model('OAuthConnection', oAuthConnectionSchema);
