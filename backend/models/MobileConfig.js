const mongoose = require('mongoose');

const mobileConfigSchema = new mongoose.Schema({
  platform: { type: String, enum: ['iOS', 'Android'], required: true },
  appType: { type: String, enum: ['Student', 'Teacher', 'Parent', 'Admin'], required: true },
  
  minimumVersion: { type: String, required: true }, 
  latestVersion: { type: String, required: true }, 
  
  updateUrl: String, 
  
  featureFlags: { type: mongoose.Schema.Types.Mixed }, 
  
  maintenanceMode: { type: Boolean, default: false },
  maintenanceMessage: String
}, { timestamps: true });

module.exports = mongoose.models.MobileConfig || mongoose.model('MobileConfig', mobileConfigSchema);
