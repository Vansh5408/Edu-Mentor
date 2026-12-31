const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
  actionType: {
    type: String,
    enum: [
      'User Deleted',
      'User Suspended',
      'User Activated',
      'User Updated',
      'Role Changed',
      'Course Approved',
      'Course Rejected',
      'System Settings Updated',
      'Admin Action'
    ],
    required: true
  },
  resourceId: { type: String, required: true },
  resourceModel: { type: String, required: true },
  details: { type: String }
}, { timestamps: true });

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ adminId: 1, createdAt: -1 });

module.exports = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
