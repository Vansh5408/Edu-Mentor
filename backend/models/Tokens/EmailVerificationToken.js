const mongoose = require('mongoose');

const emailVerificationTokenSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  otpHash: { type: String, select: false },
  otpExpiresAt: { type: Date },
  attempts: { type: Number, default: 0, min: 0 },
  lastSentAt: { type: Date, default: Date.now },
  resendCount: { type: Number, default: 0, min: 0 },
  resendWindowStart: { type: Date, default: Date.now },
  user: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'userModel' },
  userModel: { type: String, required: true, enum: ['Student', 'Teacher', 'Admin', 'Parent'] },
  expiresAt: { type: Date, required: true }
}, { timestamps: true });

emailVerificationTokenSchema.index({ user: 1, userModel: 1 });
emailVerificationTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.models.EmailVerificationToken || mongoose.model('EmailVerificationToken', emailVerificationTokenSchema);
