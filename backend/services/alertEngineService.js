const AlertRule = require('../models/AlertRule');
const AlertNotification = require('../models/AlertNotification');
const logger = require('../utils/logger');

class AlertEngineService {

        async evaluateMetric(metricName, value) {
        try {
            
            const rules = await AlertRule.find({ metricName, isActive: true });
            
            for (const rule of rules) {
                let isTriggered = false;
                
                switch (rule.condition.operator) {
                    case 'GreaterThan':
                        isTriggered = value > rule.condition.threshold;
                        break;
                    case 'LessThan':
                        isTriggered = value < rule.condition.threshold;
                        break;
                    case 'Equals':
                        isTriggered = value === rule.condition.threshold;
                        break;
                }

                if (isTriggered) {
                    await this._triggerAlert(rule, value);
                }
            }
        } catch (error) {
            logger.error('Alert Engine Evaluation Failed', error);
        }
    }

    async _triggerAlert(rule, triggerValue) {
        
        const existingAlert = await AlertNotification.findOne({ ruleId: rule._id, status: 'Active' });
        
        if (!existingAlert) {
            const alert = new AlertNotification({
                ruleId: rule._id,
                metricValueAtTrigger: triggerValue
            });
            await alert.save();
            
            
            logger.warn(`ALERT TRIGGERED: ${rule.name} - Value: ${triggerValue}`);
        }
    }
}

module.exports = new AlertEngineService();
