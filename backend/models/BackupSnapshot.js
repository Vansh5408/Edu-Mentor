const mongoose = require('mongoose');

const backupSnapshotSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  backupJobId: { type: mongoose.Schema.Types.ObjectId, ref: 'BackupJob', required: true },
  policyId: { type: mongoose.Schema.Types.ObjectId, ref: 'BackupPolicy' },
  
  name: { type: String, required: true },
  description: String,
  type: { type: String, enum: ['Full', 'Incremental', 'Differential'], required: true },
  
  filePath: { type: String, required: true },
  sizeBytes: { type: Number, required: true },
  
  checksum: { type: String, required: true }, 
  encryptionKeyId: { type: String }, 
  
  status: { type: String, enum: ['Available', 'Corrupted', 'Archived', 'Deleted'], default: 'Available' },
  
  expiresAt: { type: Date }
}, { timestamps: true });


backupSnapshotSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.models.BackupSnapshot || mongoose.model('BackupSnapshot', backupSnapshotSchema);
