const mongoose = require('mongoose');

const auditAccessLogSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  
  action: { type: String, required: true }, 
  resource: String, 
  
  ipAddress: String,
  userAgent: String,
  
  status: { type: String, enum: ['Success', 'Failure', 'Warning'], required: true },
  details: mongoose.Schema.Types.Mixed
}, { timestamps: true });

auditAccessLogSchema.index({ organizationId: 1, createdAt: -1 });

module.exports = mongoose.models.AuditAccessLog || mongoose.model('AuditAccessLog', auditAccessLogSchema);
