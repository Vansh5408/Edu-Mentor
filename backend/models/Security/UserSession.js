const mongoose = require('mongoose');

const userSessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  userType: { type: String, required: true, enum: ['Student', 'Teacher', 'Admin', 'Parent'] },
  tokenHash: { type: String, required: true, unique: true }, 
  deviceFingerprint: { type: String },
  os: { type: String },
  browser: { type: String },
  ipAddress: { type: String },
  location: { type: String },
  lastActive: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true }
}, { timestamps: true });

userSessionSchema.index({ userId: 1 });
userSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); 

module.exports = mongoose.models.UserSession || mongoose.model('UserSession', userSessionSchema);
