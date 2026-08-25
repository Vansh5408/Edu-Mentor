const mongoose = require('mongoose');

const ssoConfigurationSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, unique: true },
  
  provider: { type: String, enum: ['Google Workspace', 'Microsoft Entra ID', 'Okta', 'Custom SAML'], required: true },
  
  
  clientId: String,
  clientSecretHash: String,
  metadataUrl: String,
  issuer: String,
  
  isActive: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.models.SSOConfiguration || mongoose.model('SSOConfiguration', ssoConfigurationSchema);
