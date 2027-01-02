const mongoose = require('mongoose');
const DeveloperApplication = require('../models/DeveloperApplication');
const APIKey = require('../models/APIKey');
const Webhook = require('../models/Webhook');
const Plugin = require('../models/Plugin');
const IntegrationEngine = require('../services/IntegrationEngine');
const webhookEngine = require('../services/webhookEngine');
const crypto = require('crypto');
const { NotFoundError, BadRequestError } = require('../utils/AppError');

const getTenantId = (req) => req.tenant?._id || req.user?.tenantId;
const hashClientSecret = (secret) => `sha256$${crypto.createHash('sha256').update(secret).digest('hex')}`;

exports.createApp = async (req, res, next) => {
    try {
        const { name, description, redirectUris, scopes, websiteUrl, privacyPolicyUrl } = req.body || {};
        if (typeof name !== 'string' || !name.trim()) {
            throw new BadRequestError('Application name is required');
        }

        const rawClientSecret = `secret_${crypto.randomBytes(32).toString('hex')}`;
        const app = new DeveloperApplication({
            name: name.trim(),
            description,
            redirectUris: Array.isArray(redirectUris) ? redirectUris : [],
            scopes: Array.isArray(scopes) ? scopes : [],
            websiteUrl,
            privacyPolicyUrl,
            developerId: req.user._id,
            tenantId: getTenantId(req),
            clientId: `client_${crypto.randomBytes(12).toString('hex')}`,
            clientSecret: hashClientSecret(rawClientSecret)
        });
        await app.save();

        const responseData = app.toObject();
        responseData.clientSecret = rawClientSecret;
        res.status(201).json({ success: true, data: responseData });
    } catch (error) { next(error); }
};

exports.getApps = async (req, res, next) => {
    try {
        const apps = await DeveloperApplication.find({ developerId: req.user._id }).select('-clientSecret');
        res.status(200).json({ success: true, data: apps });
    } catch (error) { next(error); }
};


exports.generateApiKey = async (req, res, next) => {
    try {
        const { name, scopes, expiresAt } = req.body || {};
        if (typeof name !== 'string' || !name.trim()) {
            throw new BadRequestError('API key name is required');
        }

        const rawKey = `edu_live_${crypto.randomBytes(24).toString('hex')}`;
        const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');

        const apiKey = new APIKey({
            name: name.trim(),
            scopes: Array.isArray(scopes) ? scopes : [],
            expiresAt,
            userId: req.user._id,
            tenantId: getTenantId(req),
            keyHash,
            prefix: rawKey.substring(0, 12),
            status: 'Active'
        });
        await apiKey.save();

        const safeKey = apiKey.toObject();
        delete safeKey.keyHash;
        res.status(201).json({ success: true, secretKey: rawKey, data: { ...safeKey, rawKey } });
    } catch (error) { next(error); }
};

exports.getApiKeys = async (req, res, next) => {
    try {
        const keys = await APIKey.find({ userId: req.user._id, status: 'Active' }).select('-keyHash');
        res.status(200).json({ success: true, data: keys });
    } catch (error) { next(error); }
};

exports.revokeApiKey = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            throw new BadRequestError('Invalid API key ID');
        }
        const key = await APIKey.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id },
            { status: 'Revoked' },
            { returnDocument: 'after' }
        ).select('-keyHash');
        if (!key) throw new NotFoundError('API Key not found');
        res.status(200).json({ success: true, data: key });
    } catch (error) { next(error); }
};


exports.createWebhook = async (req, res, next) => {
    try {
        const { name, targetUrl, events, retryCount } = req.body || {};
        if (typeof name !== 'string' || !name.trim()) {
            throw new BadRequestError('Webhook name is required');
        }
        if (!Array.isArray(events) || events.length === 0 || !events.every(e => typeof e === 'string' && e.trim())) {
            throw new BadRequestError('events must be a non-empty array of strings');
        }

        const safeUrl = await webhookEngine.validateTargetUrl(targetUrl);
        const secret = crypto.randomBytes(32).toString('hex');

        const webhook = new Webhook({
            name: name.trim(),
            targetUrl: safeUrl,
            events,
            retryCount: typeof retryCount === 'number' && retryCount >= 0 && retryCount <= 10 ? retryCount : 3,
            userId: req.user._id,
            tenantId: getTenantId(req),
            secret
        });
        await webhook.save();

        const responseData = webhook.toObject();
        responseData.secret = secret;
        res.status(201).json({ success: true, data: responseData });
    } catch (error) { next(error); }
};

exports.getWebhooks = async (req, res, next) => {
    try {
        const webhooks = await Webhook.find({ userId: req.user._id }).select('-secret');
        res.status(200).json({ success: true, data: webhooks });
    } catch (error) { next(error); }
};


exports.getMarketplacePlugins = async (req, res, next) => {
    try {
        const plugins = await Plugin.find({ status: 'Published' });
        res.status(200).json({ success: true, data: plugins });
    } catch (error) { next(error); }
};

exports.installPlugin = async (req, res, next) => {
    try {
        const pluginId = req.body?.pluginId || req.params?.id;
        if (!pluginId || !mongoose.Types.ObjectId.isValid(pluginId)) {
            throw new BadRequestError('Valid pluginId is required');
        }
        const plugin = await Plugin.findOne({ _id: pluginId, status: 'Published' });
        if (!plugin) {
            throw new NotFoundError('Published plugin not found');
        }
        const integration = await IntegrationEngine.installIntegration(getTenantId(req), plugin._id, req.user._id);
        res.status(200).json({ success: true, message: 'Plugin installed successfully', data: integration });
    } catch (error) { next(error); }
};
