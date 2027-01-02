const Webhook = require('../models/Webhook');
const WebhookDelivery = require('../models/WebhookDelivery');
const crypto = require('crypto');
const dns = require('dns').promises;
const net = require('net');
const logger = require('../utils/logger');
const IntegrationUsage = require('../models/IntegrationUsage');
const axios = require('axios');

const BLOCKED_HOSTNAMES = new Set([
    'localhost',
    'metadata.google.internal',
    'metadata.internal',
    '0.0.0.0'
]);

const isPrivateIPv4 = (ip) => {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some(n => Number.isNaN(n) || n < 0 || n > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
};

const isPrivateIPv6 = (ip) => {
    const normalized = ip.toLowerCase();
    if (normalized === '::' || normalized === '::1') return true;
    if (normalized.startsWith('::ffff:')) {
        const mapped = normalized.slice(7);
        if (net.isIPv4(mapped)) return isPrivateIPv4(mapped);
    }
    const firstSegment = parseInt(normalized.split(':')[0] || '0', 16);
    if ((firstSegment & 0xfe00) === 0xfc00) return true; // fc00::/7
    if ((firstSegment & 0xffc0) === 0xfe80) return true; // fe80::/10
    if ((firstSegment & 0xff00) === 0xff00) return true; // ff00::/8
    return false;
};

const isBlockedIP = (ip) => {
    const family = net.isIP(ip);
    if (family === 4) return isPrivateIPv4(ip);
    if (family === 6) return isPrivateIPv6(ip);
    return true;
};

const validateWebhookTargetUrl = async (rawUrl) => {
    if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
        throw new Error('Webhook targetUrl must be a non-empty string');
    }

    let parsed;
    try {
        parsed = new URL(rawUrl.trim());
    } catch {
        throw new Error('Invalid webhook targetUrl');
    }

    const isProd = process.env.NODE_ENV === 'production';
    if (parsed.protocol !== 'https:' && (isProd || parsed.protocol !== 'http:')) {
        throw new Error(isProd ? 'Webhook targetUrl must use HTTPS' : 'Webhook targetUrl must use HTTP or HTTPS');
    }

    if (parsed.username || parsed.password) {
        throw new Error('Webhook targetUrl must not contain embedded credentials');
    }

    const hostname = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
    if (!hostname || BLOCKED_HOSTNAMES.has(hostname) || hostname.endsWith('.localhost')) {
        throw new Error('Webhook targetUrl host is not allowed');
    }

    if (net.isIP(hostname)) {
        if (isBlockedIP(hostname)) {
            throw new Error('Webhook targetUrl resolves to a disallowed IP range');
        }
    } else {
        const records = await dns.lookup(hostname, { all: true, verbatim: true });
        if (!records || records.length === 0) {
            throw new Error('Webhook targetUrl hostname could not be resolved');
        }
        for (const rec of records) {
            if (isBlockedIP(rec.address)) {
                throw new Error('Webhook targetUrl resolves to a disallowed IP range');
            }
        }
    }

    return parsed.toString();
};

class WebhookEngine {

    async validateTargetUrl(url) {
        return validateWebhookTargetUrl(url);
    }

    async createWebhook(userId, tenantId, webhookData) {
        if (!webhookData || typeof webhookData !== 'object') {
            throw new Error('Webhook data is required');
        }
        const safeUrl = await validateWebhookTargetUrl(webhookData.targetUrl);
        if (typeof webhookData.name !== 'string' || !webhookData.name.trim()) {
            throw new Error('Webhook name is required');
        }
        if (!Array.isArray(webhookData.events) || webhookData.events.length === 0 || !webhookData.events.every(e => typeof e === 'string' && e.trim())) {
            throw new Error('Webhook events must be a non-empty array of strings');
        }

        const secret = crypto.randomBytes(32).toString('hex');

        const webhook = new Webhook({
            userId,
            tenantId,
            name: webhookData.name.trim(),
            targetUrl: safeUrl,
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
            }).select('+secret');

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
            const safeUrl = await validateWebhookTargetUrl(webhook.targetUrl);
            if (!webhook.secret) {
                throw new Error('Webhook signing secret unavailable');
            }

            const stringPayload = JSON.stringify(payload);
            const signature = crypto.createHmac('sha256', webhook.secret).update(stringPayload).digest('hex');

            const response = await axios.post(safeUrl, payload, {
                headers: {
                    'x-edumentor-signature': signature,
                    'x-edumentor-event': eventName,
                    'Content-Type': 'application/json'
                },
                timeout: 5000,
                maxRedirects: 0,
                maxContentLength: 64 * 1024,
                maxBodyLength: 64 * 1024,
                validateStatus: (status) => status >= 200 && status < 300
            });

            delivery.status = 'Success';
            delivery.statusCode = response.status;
            delivery.responseBody = 'OK';
            success = true;
        } catch (error) {
            delivery.status = 'Failed';
            delivery.statusCode = error.response ? error.response.status : 500;
            delivery.responseBody = (error.message || 'Delivery failed').slice(0, 500);
        } finally {
            delivery.durationMs = Date.now() - startTime;
            await delivery.save();

            if (webhook.tenantId) {
                const date = new Date();
                date.setUTCHours(0, 0, 0, 0);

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
