const mongoose = require('mongoose');

const consentRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  policyId: { type: mongoose.Schema.Types.ObjectId, ref: 'PrivacyPolicy', required: true },
  consentType: { type: String, enum: ['User Consent', 'Parent Consent', 'Student Consent', 'Data Processing', 'Communication', 'AI Usage'], required: true },
  status: { type: String, enum: ['Granted', 'Withdrawn', 'Expired'], required: true },
  grantedAt: { type: Date },
  withdrawnAt: { type: Date },
  expiresAt: { type: Date },
  ipAddress: { type: String },
  userAgent: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed } 
}, { timestamps: true });

module.exports = mongoose.models.ConsentRecord || mongoose.model('ConsentRecord', consentRecordSchema);
