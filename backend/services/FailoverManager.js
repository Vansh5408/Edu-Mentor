const FailoverConfiguration = require('../models/FailoverConfiguration');
const SystemHealth = require('../models/SystemHealth');
const AuditService = require('./auditService');
const logger = require('../utils/logger');

class FailoverManager {
    async evaluateHealthAndFailover(tenantId) {
    try {
      
      const latestHealth = await SystemHealth.findOne().sort({ timestamp: -1 });
      if (!latestHealth) return;

      
      const configs = await FailoverConfiguration.find({ autoFailoverEnabled: true });

      for (const config of configs) {
        
        const healthComponent = this._mapServiceToComponent(config.serviceName);
        
        if (healthComponent && latestHealth.components[healthComponent]) {
          const status = latestHealth.components[healthComponent].status;
          
          if (status === 'Down' || status === 'Degraded') {
            await this._handleDegradedService(tenantId, config);
          } else {
            
            
          }
        }
      }
    } catch (error) {
      logger.error('Error evaluating failover', error);
    }
  }

    async triggerFailover(tenantId, userId, configId, targetEndpoint) {
    const config = await FailoverConfiguration.findById(configId);
    if (!config) throw new Error('Failover configuration not found');

    if (targetEndpoint !== 'Primary' && targetEndpoint !== 'Secondary') {
      throw new Error('Invalid target endpoint');
    }

    const previousEndpoint = config.currentActiveEndpoint;
    
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    config.currentActiveEndpoint = targetEndpoint;
    config.lastFailoverEvent = new Date();
    await config.save();

    await AuditService.logRecoveryEvent(tenantId, userId, 'Failover Triggered', config._id, 'FailoverConfiguration', {
      service: config.serviceName,
      from: previousEndpoint,
      to: targetEndpoint
    });

    return config;
  }

  async _handleDegradedService(tenantId, config) {
    
    if (config.currentActiveEndpoint === 'Primary') {
      logger.warn(`Auto-failover triggered for ${config.serviceName}`);
      
      
      const systemUserId = null; 
      
      await this.triggerFailover(tenantId, systemUserId, config._id, 'Secondary')
        .catch(e => logger.error(`Auto-failover failed for ${config.serviceName}`, e));
    }
  }

  _mapServiceToComponent(serviceName) {
    const map = {
      'PrimaryDatabase': 'database',
      'RedisCache': 'cache',
      'MainAPI': 'authService'
    };
    return map[serviceName];
  }
}

module.exports = new FailoverManager();
