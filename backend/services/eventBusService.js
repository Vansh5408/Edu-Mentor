const EventEmitter = require('events');
const EventLog = require('../models/EventLog');
const logger = require('../utils/logger');



class EventBus extends EventEmitter {
    constructor() {
        super();
        
        
        this.on('event', async (eventData) => {
            try {
                const log = new EventLog(eventData);
                await log.save();
                
                
                
            } catch (error) {
                logger.error('Failed to log event', error);
            }
        });
    }

        publish(eventName, data, context = {}) {
        const payload = {
            eventName,
            payload: data,
            tenantId: context.tenantId,
            userId: context.userId,
            category: context.category || 'System',
            ipAddress: context.ipAddress,
            userAgent: context.userAgent,
            timestamp: new Date()
        };
        
        
        this.emit('event', payload);
        
        
        this.emit(eventName, payload);
    }
}

module.exports = new EventBus();
