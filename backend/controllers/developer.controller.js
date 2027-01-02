const crypto = require('crypto');
const DeveloperApplication = require('../models/DeveloperApplication');
const APIManagementService = require('../services/APIManagementService');
const WebhookEngine = require('../services/webhookEngine');
const Webhook = require('../models/Webhook');

const getTenantId = (req) => req.tenant?._id || req.user?.tenantId;
const hashClientSecret = (secret) => `sha256$${crypto.createHash('sha256').update(secret).digest('hex')}`;

exports.createDeveloperApp = async (req, res) => {
  try {
    const { name, description, redirectUris, scopes, websiteUrl, privacyPolicyUrl } = req.body || {};
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Application name is required' });
    }

    const clientId = 'client_' + crypto.randomBytes(12).toString('hex');
    const rawClientSecret = 'secret_' + crypto.randomBytes(32).toString('hex');

    const app = new DeveloperApplication({
      name: name.trim(),
      description,
      redirectUris: Array.isArray(redirectUris) ? redirectUris : [],
      scopes: Array.isArray(scopes) ? scopes : [],
      websiteUrl,
      privacyPolicyUrl,
      developerId: req.user._id,
      tenantId: getTenantId(req),
      clientId,
      clientSecret: hashClientSecret(rawClientSecret)
    });

    await app.save();
    const responseData = app.toObject();
    responseData.clientSecret = rawClientSecret;
    res.status(201).json({ success: true, data: responseData });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getDeveloperApps = async (req, res) => {
  try {
    const apps = await DeveloperApplication.find({ developerId: req.user._id }).select('-clientSecret');
    res.status(200).json({ success: true, count: apps.length, data: apps });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch developer applications' });
  }
};

exports.generateAPIKey = async (req, res) => {
  try {
    const { name, scopes } = req.body || {};
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ success: false, message: 'API key name is required' });
    }

    const { apiKey, secretKey } = await APIManagementService.generateAPIKey(
      req.user._id,
      getTenantId(req),
      name.trim(),
      Array.isArray(scopes) ? scopes : []
    );

    const safeKey = apiKey.toObject();
    delete safeKey.keyHash;
    res.status(201).json({
      success: true,
      data: safeKey,
      secretKey
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.createWebhook = async (req, res) => {
  try {
    const { name, targetUrl, events } = req.body || {};
    const webhook = await WebhookEngine.createWebhook(
      req.user._id,
      getTenantId(req),
      { name, targetUrl, events }
    );
    const responseData = webhook.toObject();
    responseData.secret = webhook.secret;
    res.status(201).json({ success: true, data: responseData });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getWebhooks = async (req, res) => {
  try {
    const webhooks = await Webhook.find({ userId: req.user._id }).select('-secret');
    res.status(200).json({ success: true, count: webhooks.length, data: webhooks });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch webhooks' });
  }
};
