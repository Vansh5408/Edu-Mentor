const mongoose = require('mongoose');
const AuditAccessLog = require('../models/iam/AuditAccessLog');
const PrivacyAudit = require('../models/PrivacyAudit');

class AuditService {
    constructor() {
        this.privacyBuffer = [];
        this.maxBufferSize = 500;
        this.batchSize = 50;
        this.flushInterval = 5000;
        this.timer = null;
        if (process.env.NODE_ENV !== 'test') {
            this.startBatchProcessing();
        }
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
        if (this.timer) return;
        this.timer = setInterval(() => this.flushPrivacyLogs(), this.flushInterval);
        if (typeof this.timer.unref === 'function') {
            this.timer.unref();
        }
    }

    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    logPrivacyEvent(auditData) {
        if (this.privacyBuffer.length >= this.maxBufferSize) {
            this.privacyBuffer.shift();
        }
        this.privacyBuffer.push(auditData);
        if (this.privacyBuffer.length >= this.batchSize) {
            this.flushPrivacyLogs();
        }
    }

    async flushPrivacyLogs() {
        if (this.privacyBuffer.length === 0 || mongoose.connection.readyState !== 1) return;
        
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
