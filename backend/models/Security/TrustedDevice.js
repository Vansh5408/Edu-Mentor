const mongoose = require('mongoose');

const trustedDeviceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  userType: { type: String, required: true, enum: ['Student', 'Teacher', 'Admin', 'Parent'] },
  deviceFingerprint: { type: String, required: true },
  name: { type: String }, 
  os: { type: String },
  browser: { type: String },
  ipAddress: { type: String },
  location: { type: String },
  lastActive: { type: Date, default: Date.now },
  firstLogin: { type: Date, default: Date.now }
}, { timestamps: true });

trustedDeviceSchema.index({ userId: 1, deviceFingerprint: 1 }, { unique: true });

module.exports = mongoose.models.TrustedDevice || mongoose.model('TrustedDevice', trustedDeviceSchema);
