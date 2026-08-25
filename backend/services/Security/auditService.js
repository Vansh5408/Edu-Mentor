const EventEmitter = require('events');
const AuditLog = require('../../models/Security/AuditLog');
const ActivityLog = require('../../models/Security/ActivityLog');
const logger = require('../../utils/logger');

class AuditEmitter extends EventEmitter {}
const auditEvents = new AuditEmitter();


auditEvents.on('log', async (data) => {
  try {
    const log = new AuditLog(data);
    await log.save();
  } catch (error) {
    logger.error(`Audit Log Failed: ${error.message}`, { data });
  }
});


auditEvents.on('activity', async (data) => {
  try {
    const activity = new ActivityLog(data);
    await activity.save();
  } catch (error) {
    logger.error(`Activity Log Failed: ${error.message}`, { data });
  }
});

class AuditService {
    static logAction({ actorId, actorType, action, entity, entityId, ipAddress, deviceInfo, result, metadata }) {
    auditEvents.emit('log', { actorId, actorType, action, entity, entityId, ipAddress, deviceInfo, result, metadata });
  }

    static logActivity({ userId, userType, activityType, description, metadata, ipAddress }) {
    auditEvents.emit('activity', { userId, userType, activityType, description, metadata, ipAddress });
  }
}

module.exports = AuditService;
