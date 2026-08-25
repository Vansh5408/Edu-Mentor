const mongoose = require('mongoose');

const tenantSettingsSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: true,
    unique: true
  },
  brandName: { type: String },
  logo: { type: String },
  themeColors: {
    primary: String,
    secondary: String,
    accent: String
  },
  emailTemplates: {
    welcome: String,
    passwordReset: String,
    certificate: String
  },
  landingPage: {
    enabled: { type: Boolean, default: true },
    heroTitle: String,
    heroSubtitle: String
  },
  navigation: { type: mongoose.Schema.Types.Mixed },
  footer: { type: mongoose.Schema.Types.Mixed },
  homepageBanner: {
    enabled: { type: Boolean, default: false },
    text: String,
    link: String
  },
  language: { type: String, default: 'en' },
  timezone: { type: String, default: 'UTC' },
  academicSession: { type: String }
}, { timestamps: true });

module.exports = mongoose.models.TenantSettings || mongoose.model('TenantSettings', tenantSettingsSchema);
