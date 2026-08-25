const mongoose = require('mongoose');

const certificateVerificationSchema = new mongoose.Schema({
  certificateRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Certificate', required: true },
  
  verifiedAt: { type: Date, default: Date.now },
  ipAddress: { type: String },
  userAgent: { type: String },
  
  statusReturned: { type: String, enum: ['Valid', 'Revoked'], required: true }
});

certificateVerificationSchema.index({ certificateRef: 1, verifiedAt: -1 });

module.exports = mongoose.models.CertificateVerification || mongoose.model('CertificateVerification', certificateVerificationSchema);
