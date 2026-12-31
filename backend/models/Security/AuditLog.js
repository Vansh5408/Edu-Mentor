const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  actorId: { type: mongoose.Schema.Types.ObjectId, required: true },
  actorType: { type: String, required: true, enum: ['Student', 'Teacher', 'Admin', 'Parent', 'System'] },
  action: { type: String, required: true },
  entity: { type: String, required: true },
  entityId: { type: mongoose.Schema.Types.ObjectId },
  ipAddress: { type: String },
  deviceInfo: { type: String },
  result: { type: String, enum: ['Success', 'Failure', 'Warning'], default: 'Success' },
  metadata: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

auditLogSchema.index({ actorId: 1, action: 1 });
auditLogSchema.index({ entity: 1, entityId: 1 });
auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.models.SecurityAuditLog || mongoose.model('SecurityAuditLog', auditLogSchema);
