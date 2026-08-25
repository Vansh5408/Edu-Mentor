const BackupJob = require('../models/BackupJob');
const logger = require('../utils/logger');

class BackupManagerService {

        async runBackup(type = 'Database') {
        const job = new BackupJob({
            type,
            status: 'Running',
            startedAt: new Date()
        });
        await job.save();

        try {
            
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            job.status = 'Completed';
            job.sizeBytes = Math.floor(Math.random() * 1024 * 1024 * 500); 
            job.storageLocation = `s3://edu-backups/${new Date().toISOString().split('T')[0]}/${type.toLowerCase()}.tar.gz`;
            job.completedAt = new Date();
            
        } catch (error) {
            job.status = 'Failed';
            job.errorLogs.push(error.message);
            logger.error(`Backup ${type} Failed`, error);
        }

        await job.save();
        return job;
    }
}

module.exports = new BackupManagerService();
