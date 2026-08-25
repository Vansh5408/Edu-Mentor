const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  actionType: { 
    type: String, 
    enum: ['User Deleted', 'User Suspended', 'Role Changed', 'Course Approved', 'Course Rejected', 'System Settings Updated'],
    required: true
  },
  resourceId: { type: String, required: true },
  resourceModel: { type: String, required: true }, 
  details: { type: String } 
}, { timestamps: true });

auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
