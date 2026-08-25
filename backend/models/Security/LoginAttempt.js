const mongoose = require('mongoose');

const loginAttemptSchema = new mongoose.Schema({
  email: { type: String, required: true },
  ipAddress: { type: String, required: true },
  deviceFingerprint: { type: String },
  success: { type: Boolean, required: true },
  timestamp: { type: Date, default: Date.now },
  failureReason: { type: String }
});

loginAttemptSchema.index({ email: 1, timestamp: -1 });
loginAttemptSchema.index({ ipAddress: 1, timestamp: -1 });
loginAttemptSchema.index({ timestamp: 1 }, { expireAfterSeconds: 86400 }); 

module.exports = mongoose.models.LoginAttempt || mongoose.model('LoginAttempt', loginAttemptSchema);
