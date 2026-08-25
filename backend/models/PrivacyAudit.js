const mongoose = require('mongoose');

const privacyAuditSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  targetUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  actionType: { type: String, enum: ['Data Access', 'Data Modification', 'Data Export', 'Consent Change', 'Policy Change', 'Admin Action', 'AI Data Usage'], required: true },
  resourceType: { type: String, required: true }, 
  resourceId: { type: String },
  details: { type: mongoose.Schema.Types.Mixed }, 
  ipAddress: { type: String },
  userAgent: { type: String },
  status: { type: String, enum: ['Success', 'Failed', 'Denied'], default: 'Success' }
}, { timestamps: true });


privacyAuditSchema.index({ createdAt: -1, actionType: 1 });
privacyAuditSchema.index({ targetUserId: 1 });

module.exports = mongoose.models.PrivacyAudit || mongoose.model('PrivacyAudit', privacyAuditSchema);
