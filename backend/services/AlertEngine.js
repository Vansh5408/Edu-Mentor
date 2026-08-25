const AlertRule = require('../models/AlertRule');
const AlertNotification = require('../models/AlertNotification');
const Incident = require('../models/Incident');
const logger = require('../utils/logger');

class AlertEngine {
    async evaluateMetric(metricName, currentValue) {
    try {
      const activeRules = await AlertRule.find({ metricName, isActive: true });
      
      for (const rule of activeRules) {
        if (this._checkCondition(currentValue, rule.condition)) {
          await this._triggerAlert(rule, currentValue);
        }
      }
    } catch (error) {
      logger.error('Alert evaluation failed', error);
    }
  }

  _checkCondition(value, condition) {
    switch (condition.operator) {
      case 'GreaterThan': return value > condition.threshold;
      case 'LessThan': return value < condition.threshold;
      case 'Equals': return value === condition.threshold;
      case 'NotEquals': return value !== condition.threshold;
      default: return false;
    }
  }

  async _triggerAlert(rule, value) {
    
    const existingAlert = await AlertNotification.findOne({
      ruleId: rule._id,
      status: 'Active'
    });

    if (existingAlert) {
      
      existingAlert.metricValueAtTrigger = value;
      await existingAlert.save();
      return;
    }

    const alert = new AlertNotification({
      ruleId: rule._id,
      metricValueAtTrigger: value,
      status: 'Active',
      triggeredAt: new Date()
    });

    await alert.save();
    logger.warn(`Alert triggered for rule: ${rule.name} (value: ${value})`);

    
    if (rule.severity === 'Critical') {
      await this._escalateToIncident(rule, value);
    }

    
    
  }

  async _escalateToIncident(rule, value) {
    const incident = new Incident({
      title: `[Critical] ${rule.name}`,
      description: `Metric ${rule.metricName} violated threshold. Current value: ${value}. Threshold: ${rule.condition.operator} ${rule.condition.threshold}`,
      severity: 'SEV-1',
      status: 'Investigating',
      timeline: [{
        statusUpdate: 'Auto-escalated from Critical Alert rule',
        timestamp: new Date()
      }]
    });

    await incident.save();
  }
}

module.exports = new AlertEngine();
