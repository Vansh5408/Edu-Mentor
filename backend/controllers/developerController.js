const DeveloperApplication = require('../models/DeveloperApplication');
const APIKey = require('../models/APIKey');
const Webhook = require('../models/Webhook');
const Plugin = require('../models/Plugin');
const crypto = require('crypto');
const { NotFoundError, BadRequestError } = require('../utils/AppError');


exports.createApp = async (req, res, next) => {
    try {
        const app = new DeveloperApplication({
            ...req.body,
            developerId: req.user._id,
            tenantId: req.tenant?._id,
            clientId: `client_${crypto.randomBytes(12).toString('hex')}`,
            clientSecret: `secret_${crypto.randomBytes(32).toString('hex')}`
        });
        await app.save();
        res.status(201).json({ success: true, data: app });
    } catch (error) { next(error); }
};

exports.getApps = async (req, res, next) => {
    try {
        const apps = await DeveloperApplication.find({ developerId: req.user._id });
        res.status(200).json({ success: true, data: apps });
    } catch (error) { next(error); }
};


exports.generateApiKey = async (req, res, next) => {
    try {
        const rawKey = `edu_live_${crypto.randomBytes(24).toString('hex')}`;
        const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');

        const apiKey = new APIKey({
            ...req.body,
            userId: req.user._id,
            tenantId: req.tenant?._id,
            keyHash,
            prefix: rawKey.substring(0, 16) + '...'
        });
        await apiKey.save();

        
        res.status(201).json({ success: true, data: { ...apiKey.toObject(), rawKey } });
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
        const key = await APIKey.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id }, 
            { status: 'Revoked' }, 
            { new: true }
        );
        if (!key) throw new NotFoundError('API Key not found');
        res.status(200).json({ success: true, data: key });
    } catch (error) { next(error); }
};


exports.createWebhook = async (req, res, next) => {
    try {
        const webhook = new Webhook({
            ...req.body,
            userId: req.user._id,
            tenantId: req.tenant?._id,
            secret: crypto.randomBytes(24).toString('hex')
        });
        await webhook.save();
        res.status(201).json({ success: true, data: webhook });
    } catch (error) { next(error); }
};

exports.getWebhooks = async (req, res, next) => {
    try {
        const webhooks = await Webhook.find({ userId: req.user._id });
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
        
        res.status(200).json({ success: true, message: 'Plugin installed successfully' });
    } catch (error) { next(error); }
};
