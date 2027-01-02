const mongoose = require('mongoose');

const integrationSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  provider: { type: String, required: true }, 
  
  marketplaceIntegrationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plugin' }, 
  
  version: { type: String },
  
  credentials: {
    accessToken: { type: String, select: false },
    refreshToken: { type: String, select: false },
    expiresAt: Date,
    apiKey: { type: String, select: false },
    
    config: mongoose.Schema.Types.Mixed
  },
  
  status: { type: String, enum: ['Active', 'Error', 'Disconnected', 'Pending Configuration'], default: 'Active' },
  
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastSyncedAt: Date,
  syncStatus: { type: String, enum: ['Success', 'Failed', 'In Progress', 'Idle'], default: 'Idle' }
}, { timestamps: true });

module.exports = mongoose.models.Integration || mongoose.model('Integration', integrationSchema);
