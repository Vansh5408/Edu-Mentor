const mongoose = require('mongoose');
const SystemHealth = require('../models/SystemHealth');
const ServiceStatus = require('../models/ServiceStatus');
const logger = require('../utils/logger');

class HealthEngineService {

        async executeHealthCheck() {
        let dbStatus = 'Down';
        let dbLatency = -1;

        
        try {
            const start = Date.now();
            await mongoose.connection.db.admin().ping();
            dbLatency = Date.now() - start;
            dbStatus = 'Operational';
        } catch (error) {
            logger.error('Database Health Check Failed', error);
        }

        
        await ServiceStatus.findOneAndUpdate(
            { serviceName: 'MongoDB Primary' },
            { 
                currentStatus: dbStatus, 
                lastUpdated: Date.now(), 
                dependencyType: 'Database' 
            },
            { upsert: true, new: true }
        );

        
        const overallStatus = dbStatus === 'Operational' ? 'Healthy' : 'Degraded';

        const healthSnapshot = new SystemHealth({
            overallStatus,
            components: {
                database: { status: dbStatus, latencyMs: dbLatency, lastChecked: Date.now() },
                
                cache: { status: 'Operational', latencyMs: 2, lastChecked: Date.now() },
                authService: { status: 'Operational', latencyMs: 15, lastChecked: Date.now() },
            }
        });

        await healthSnapshot.save();
        
        return healthSnapshot;
    }
}

module.exports = new HealthEngineService();
