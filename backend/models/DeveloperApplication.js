const mongoose = require('mongoose');

const developerApplicationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  
  developerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  clientId: { type: String, required: true, unique: true },
  clientSecret: { type: String, required: true, select: false },
  
  redirectUris: [String],
  
  status: { type: String, enum: ['Active', 'Suspended', 'Revoked'], default: 'Active' },
  scopes: [String], 
  
  websiteUrl: String,
  privacyPolicyUrl: String
}, { timestamps: true });

module.exports = mongoose.models.DeveloperApplication || mongoose.model('DeveloperApplication', developerApplicationSchema);
