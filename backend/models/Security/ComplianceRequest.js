const mongoose = require('mongoose');

const complianceRequestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  userType: { type: String, required: true, enum: ['Student', 'Teacher', 'Admin', 'Parent'] },
  requestType: { type: String, enum: ['DataExport', 'AccountDeletion'], required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Processing', 'Completed', 'Rejected'], default: 'Pending' },
  adminNotes: { type: String },
  downloadUrl: { type: String }, 
  expiresAt: { type: Date }
}, { timestamps: true });

complianceRequestSchema.index({ userId: 1, requestType: 1 });

module.exports = mongoose.models.ComplianceRequest || mongoose.model('ComplianceRequest', complianceRequestSchema);
