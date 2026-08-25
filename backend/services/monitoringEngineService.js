const ApplicationMetric = require('../models/ApplicationMetric');
const ErrorLog = require('../models/ErrorLog');
const logger = require('../utils/logger');



class MonitoringEngineService {
    
        async recordMetric(metricName, value, unit, tags = {}) {
        try {
            
            
            const metric = new ApplicationMetric({
                metricName,
                value,
                unit,
                tags
            });
            
            metric.save().catch(err => logger.error('Failed to save metric', err));
        } catch (error) {
            logger.error('Monitoring Engine Error', error);
        }
    }

        async recordError(error, context = {}, handled = false) {
        try {
            const errorLog = new ErrorLog({
                errorClass: error.name || 'Error',
                message: error.message || 'Unknown Error',
                stackTrace: error.stack,
                requestContext: context,
                handled
            });
            await errorLog.save();
        } catch (err) {
            logger.error('Failed to save ErrorLog', err);
        }
    }
}

module.exports = new MonitoringEngineService();
