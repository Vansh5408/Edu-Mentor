const mongoose = require('mongoose');

const mobileDeviceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  deviceId: { type: String, required: true, unique: true }, 
  deviceModel: String, 
  osVersion: String, 
  appVersion: String, 
  
  pushToken: String, 
  
  isActive: { type: Boolean, default: true },
  lastActiveAt: { type: Date, default: Date.now }
}, { timestamps: true });


mobileDeviceSchema.index({ userId: 1, isActive: 1 });

module.exports = mongoose.models.MobileDevice || mongoose.model('MobileDevice', mobileDeviceSchema);
