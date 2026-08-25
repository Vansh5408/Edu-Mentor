const AuditAccessLog = require('../models/iam/AuditAccessLog');
const PrivacyAudit = require('../models/PrivacyAudit');

class AuditService {
    constructor() {
        this.privacyBuffer = [];
        this.batchSize = 50;
        this.flushInterval = 5000;
        this.timer = null;
        this.startBatchProcessing();
    }

        async logEvent({ organizationId, userId, action, resource, ipAddress, userAgent, status, details }) {
        try {
            await AuditAccessLog.create({
                organizationId,
                userId,
                action,
                resource,
                ipAddress,
                userAgent,
                status,
                details
            });
        } catch (error) {
            console.error('Audit Logging Failed:', error);
            
        }
    }

        startBatchProcessing() {
        this.timer = setInterval(() => this.flushPrivacyLogs(), this.flushInterval);
    }

    logPrivacyEvent(auditData) {
        this.privacyBuffer.push(auditData);
        if (this.privacyBuffer.length >= this.batchSize) {
            this.flushPrivacyLogs();
        }
    }

    async flushPrivacyLogs() {
        if (this.privacyBuffer.length === 0) return;
        
        const dataToInsert = [...this.privacyBuffer];
        this.privacyBuffer = [];
        
        try {
            await PrivacyAudit.insertMany(dataToInsert, { ordered: false });
        } catch (err) {
            console.error('Failed to flush privacy audit logs', err);
        }
    }

        async logRecoveryEvent(tenantId, userId, action, targetId, targetModel, details = {}) {
        const RecoveryAudit = require('../models/RecoveryAudit');
        try {
            const auditLog = new RecoveryAudit({
                tenantId,
                performedBy: userId,
                action,
                targetId,
                targetModel,
                details,
                status: details.status || 'Success',
                ipAddress: details.ipAddress || 'system'
            });

            await auditLog.save();
        } catch (error) {
            console.error('Failed to write to RecoveryAudit log. This is a critical security issue.', error);
        }
    }

        async getRecoveryAuditLogs(tenantId, limit = 100) {
        const RecoveryAudit = require('../models/RecoveryAudit');
        return await RecoveryAudit.find({ tenantId })
            .populate('performedBy', 'name email')
            .sort({ createdAt: -1 })
            .limit(limit);
    }
}

module.exports = new AuditService();
