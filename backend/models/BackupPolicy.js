const mongoose = require('mongoose');

const backupPolicySchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' }, 
  name: { type: String, required: true },
  description: String,
  
  targetType: { type: String, enum: ['Database', 'Filesystem', 'Configuration', 'All'], required: true },
  
  frequency: { type: String, enum: ['Hourly', 'Daily', 'Weekly', 'Monthly'], required: true },
  cronExpression: { type: String }, 
  
  retentionDays: { type: Number, default: 30 },
  
  storageLocation: { type: String, required: true }, 
  requiresEncryption: { type: Boolean, default: true },
  
  isActive: { type: Boolean, default: true },
  
  lastRunAt: { type: Date },
  nextRunAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.models.BackupPolicy || mongoose.model('BackupPolicy', backupPolicySchema);
