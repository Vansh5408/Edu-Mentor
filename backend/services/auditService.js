const mongoose = require('mongoose');
const AuditAccessLog = require('../models/iam/AuditAccessLog');
const PrivacyAudit = require('../models/PrivacyAudit');

class AuditService {
    constructor() {
        this.privacyBuffer = [];
        this.maxBufferSize = 500;
        this.batchSize = 50;
        this.flushInterval = 5000;
        this.isFlushing = false;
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
        if (this.isFlushing || this.privacyBuffer.length === 0 || mongoose.connection.readyState !== 1) return;

        this.isFlushing = true;
        const dataToInsert = this.privacyBuffer.splice(0, this.privacyBuffer.length);

        try {
            await PrivacyAudit.insertMany(dataToInsert, { ordered: false });
        } catch (err) {
            console.error('Failed to flush privacy audit logs', err);
            const combined = [...dataToInsert, ...this.privacyBuffer];
            if (combined.length > this.maxBufferSize) {
                this.privacyBuffer = combined.slice(combined.length - this.maxBufferSize);
            } else {
                this.privacyBuffer = combined;
            }
        } finally {
            this.isFlushing = false;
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
        const Admin = require('../models/Admin/Admin');
        const Teacher = require('../models/Teacher/Teacher');
        const Student = require('../models/Student/Student');

        const logs = await RecoveryAudit.find({ tenantId })
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        const userIds = [...new Set(
            logs
                .map((log) => log.performedBy && log.performedBy.toString())
                .filter((id) => id && mongoose.Types.ObjectId.isValid(id))
        )];

        if (userIds.length === 0) return logs;

        const [admins, teachers, students] = await Promise.all([
            Admin.find({ _id: { $in: userIds } }).select('fullName name email role').lean(),
            Teacher.find({ _id: { $in: userIds } }).select('fullName name email role').lean(),
            Student.find({ _id: { $in: userIds } }).select('fullName name email role').lean()
        ]);

        const userMap = new Map();
        for (const u of [...admins, ...teachers, ...students]) {
            userMap.set(u._id.toString(), {
                _id: u._id,
                name: u.name || u.fullName,
                fullName: u.fullName || u.name,
                email: u.email,
                role: u.role
            });
        }

        return logs.map((log) => ({
            ...log,
            performedBy: log.performedBy ? (userMap.get(log.performedBy.toString()) || log.performedBy) : null
        }));
    }
}

module.exports = new AuditService();
