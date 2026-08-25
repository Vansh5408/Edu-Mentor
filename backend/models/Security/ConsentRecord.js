const mongoose = require('mongoose');

const consentRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  userType: { type: String, required: true, enum: ['Student', 'Teacher', 'Admin', 'Parent'] },
  documentType: { type: String, enum: ['PrivacyPolicy', 'TermsOfService', 'CookiePolicy'], required: true },
  documentVersion: { type: String, required: true },
  consentGiven: { type: Boolean, required: true },
  ipAddress: { type: String },
  userAgent: { type: String }
}, { timestamps: true });

consentRecordSchema.index({ userId: 1, documentType: 1 });

module.exports = mongoose.models.ConsentRecord || mongoose.model('ConsentRecord', consentRecordSchema);
