const mongoose = require('mongoose');

const deviceSessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  deviceId: {
    type: String,
    required: true
  },
  deviceName: {
    type: String
  },
  deviceType: {
    type: String, 
  },
  appVersion: {
    type: String
  },
  lastSyncAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  revokedAt: {
    type: Date
  }
}, {
  timestamps: true
});


deviceSessionSchema.index({ user: 1, deviceId: 1 }, { unique: true });

module.exports = mongoose.models.DeviceSession || mongoose.model('DeviceSession', deviceSessionSchema);
