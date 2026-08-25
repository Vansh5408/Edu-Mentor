const BackupJob = require('../models/BackupJob');
const BackupSnapshot = require('../models/BackupSnapshot');
const BackupPolicy = require('../models/BackupPolicy');
const AuditService = require('./AuditService');
const crypto = require('crypto');

class BackupEngine {
    async triggerBackup(tenantId, userId, type, policyId = null) {
    const job = new BackupJob({
      tenantId,
      policyId,
      type,
      status: 'Running',
      startedAt: new Date()
    });

    await job.save();

    
    this._executeBackup(job, userId).catch(console.error);

    return job;
  }

    async _executeBackup(job, userId) {
    try {
      
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const sizeBytes = Math.floor(Math.random() * 1024 * 1024 * 100); 
      const checksum = crypto.randomBytes(16).toString('hex');
      const filePath = `s3://mock-bucket/backups/${job.tenantId || 'global'}/${job.type.toLowerCase()}-${Date.now()}.tar.gz`;

      const snapshot = new BackupSnapshot({
        tenantId: job.tenantId,
        backupJobId: job._id,
        policyId: job.policyId,
        name: `${job.type} Backup - ${new Date().toISOString()}`,
        type: 'Full',
        filePath,
        sizeBytes,
        checksum,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) 
      });

      await snapshot.save();

      job.status = 'Completed';
      job.completedAt = new Date();
      job.sizeBytes = sizeBytes;
      job.storageLocation = filePath;
      job.snapshotId = snapshot._id;
      
      await job.save();

      await AuditService.logRecoveryEvent(job.tenantId, userId, 'Backup Triggered', snapshot._id, 'BackupSnapshot', { status: 'Success', type: job.type });
    } catch (error) {
      job.status = 'Failed';
      job.errorLogs.push(error.message);
      job.completedAt = new Date();
      await job.save();
      
      await AuditService.logRecoveryEvent(job.tenantId, userId, 'Backup Triggered', job._id, 'BackupJob', { status: 'Failed', error: error.message });
    }
  }

    async getBackupJobs(tenantId) {
    return await BackupJob.find({ tenantId }).sort({ createdAt: -1 }).limit(100);
  }

    async getSnapshots(tenantId) {
    return await BackupSnapshot.find({ tenantId, status: 'Available' }).sort({ createdAt: -1 });
  }
}

module.exports = new BackupEngine();
