const mongoose = require('mongoose');

const backupJobSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  policyId: { type: mongoose.Schema.Types.ObjectId, ref: 'BackupPolicy' },
  snapshotId: { type: mongoose.Schema.Types.ObjectId, ref: 'BackupSnapshot' },
  
  type: { type: String, enum: ['Database', 'Filesystem', 'Configuration'], required: true },
  
  status: { type: String, enum: ['Pending', 'Running', 'Completed', 'Failed'], default: 'Pending' },
  
  sizeBytes: Number,
  storageLocation: String, 
  
  startedAt: Date,
  completedAt: Date,
  
  verified: { type: Boolean, default: false }, 
  errorLogs: [String]
}, { timestamps: true });

module.exports = mongoose.models.BackupJob || mongoose.model('BackupJob', backupJobSchema);
