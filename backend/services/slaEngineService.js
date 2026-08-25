const SLARecord = require('../models/support/SLARecord');

class SLAEngineService {
    
        async initializeSLA(ticketId, tenantId, priority) {
        const now = new Date();
        
        let responseHours = 24; 
        let resolutionHours = 72;
        
        if (priority === 'Critical') {
            responseHours = 1;
            resolutionHours = 4;
        } else if (priority === 'High') {
            responseHours = 4;
            resolutionHours = 24;
        } else if (priority === 'Medium') {
            responseHours = 8;
            resolutionHours = 48;
        }

        const targetResponse = new Date(now.getTime() + responseHours * 60 * 60 * 1000);
        const targetResolution = new Date(now.getTime() + resolutionHours * 60 * 60 * 1000);
        
        await SLARecord.create({
            ticketId, tenantId, priority,
            targetResponseTime: targetResponse,
            targetResolutionTime: targetResolution
        });
    }

        async recordResponse(ticketId) {
        const record = await SLARecord.findOne({ ticketId });
        if (record && !record.actualResponseTime) {
            record.actualResponseTime = Date.now();
            record.isResponseBreached = record.actualResponseTime > record.targetResponseTime;
            await record.save();
        }
    }

        async recordResolution(ticketId) {
        const record = await SLARecord.findOne({ ticketId });
        if (record && !record.actualResolutionTime) {
            record.actualResolutionTime = Date.now();
            record.isResolutionBreached = record.actualResolutionTime > record.targetResolutionTime;
            await record.save();
        }
    }
}

module.exports = new SLAEngineService();
