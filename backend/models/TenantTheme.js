const mongoose = require('mongoose');

const tenantThemeSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: true,
    unique: true
  },
  logo: String,
  primaryColor: { type: String, default: '#0f172a' },
  secondaryColor: { type: String, default: '#3b82f6' },
  fonts: {
    heading: { type: String, default: 'Inter' },
    body: { type: String, default: 'Inter' }
  },
  icons: { type: String, default: 'lucide' },
  landingPageStyle: { type: String, default: 'modern' },
  dashboardTheme: { type: String, default: 'default' },
  darkModePreference: {
    type: String,
    enum: ['system', 'light', 'dark', 'user-toggle'],
    default: 'user-toggle'
  }
}, { timestamps: true });

module.exports = mongoose.models.TenantTheme || mongoose.model('TenantTheme', tenantThemeSchema);
