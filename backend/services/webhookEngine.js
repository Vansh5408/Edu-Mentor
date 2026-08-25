const Webhook = require('../models/Webhook');
const WebhookDelivery = require('../models/WebhookDelivery');
const crypto = require('crypto');
const logger = require('../utils/logger');
const IntegrationUsage = require('../models/IntegrationUsage');
const axios = require('axios'); 

class WebhookEngine {
    
        async createWebhook(userId, tenantId, webhookData) {
        const secret = webhookData.secret || crypto.randomBytes(32).toString('hex');
        
        const webhook = new Webhook({
            userId,
            tenantId,
            name: webhookData.name,
            targetUrl: webhookData.targetUrl,
            events: webhookData.events,
            secret
        });

        await webhook.save();
        return webhook;
    }

        async dispatchEvent(tenantId, eventName, payload) {
        try {
            
            const webhooks = await Webhook.find({ 
                tenantId, 
                isActive: true, 
                events: eventName 
            });

            if (webhooks.length === 0) return;

            for (const hook of webhooks) {
                
                this._deliverWebhook(hook, eventName, payload).catch(e => logger.error('Webhook queue error', e));
            }
        } catch (error) {
            logger.error('Error in WebhookEngine dispatch', error);
        }
    }

    async _deliverWebhook(webhook, eventName, payload) {
        const delivery = new WebhookDelivery({
            webhookId: webhook._id,
            tenantId: webhook.tenantId,
            event: eventName,
            payload,
            status: 'Pending'
        });
        await delivery.save();

        const startTime = Date.now();
        let success = false;

        try {
            
            const stringPayload = JSON.stringify(payload);
            const signature = crypto.createHmac('sha256', webhook.secret).update(stringPayload).digest('hex');

            
            await axios.post(webhook.targetUrl, payload, {
                headers: { 
                    'x-edumentor-signature': signature,
                    'x-edumentor-event': eventName,
                    'Content-Type': 'application/json'
                },
                timeout: 5000 
            });

            delivery.status = 'Success';
            delivery.statusCode = 200;
            delivery.responseBody = 'OK';
            success = true;
        } catch (error) {
            delivery.status = 'Failed';
            delivery.statusCode = error.response ? error.response.status : 500;
            delivery.responseBody = error.message;
            
        } finally {
            delivery.durationMs = Date.now() - startTime;
            await delivery.save();
            
            
            if (webhook.tenantId) {
                const date = new Date();
                date.setHours(0, 0, 0, 0);
                
                const update = { $inc: {} };
                if (success) update.$inc.webhookDeliveries = 1;
                else update.$inc.failedWebhookDeliveries = 1;

                await IntegrationUsage.findOneAndUpdate(
                    { tenantId: webhook.tenantId, date },
                    update,
                    { upsert: true }
                ).catch(err => logger.error('Failed to log webhook usage', err));
            }
        }
    }
}

module.exports = new WebhookEngine();
