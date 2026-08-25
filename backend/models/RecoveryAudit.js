const mongoose = require('mongoose');

const recoveryAuditSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  action: { type: String, enum: ['Backup Configured', 'Backup Triggered', 'Snapshot Deleted', 'Restore Initiated', 'Failover Triggered'], required: true },
  
  targetId: { type: mongoose.Schema.Types.ObjectId }, 
  targetModel: { type: String }, 
  
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ipAddress: String,
  
  details: { type: mongoose.Schema.Types.Mixed }, 
  
  status: { type: String, enum: ['Success', 'Failed', 'Unauthorized'], default: 'Success' }
}, { timestamps: true });




module.exports = mongoose.models.RecoveryAudit || mongoose.model('RecoveryAudit', recoveryAuditSchema);
