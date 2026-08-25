const DeveloperApplication = require('../models/DeveloperApplication');
const APIManagementService = require('../services/APIManagementService');
const WebhookEngine = require('../services/WebhookEngine');
const Webhook = require('../models/Webhook');

exports.createDeveloperApp = async (req, res) => {
  try {
    const { name, description, redirectUris, websiteUrl, privacyPolicyUrl } = req.body;
    
    const clientId = 'client_' + require('crypto').randomBytes(8).toString('hex');
    const clientSecret = require('crypto').randomBytes(32).toString('hex');

    const app = new DeveloperApplication({
      name,
      description,
      redirectUris,
      websiteUrl,
      privacyPolicyUrl,
      developerId: req.user._id,
      tenantId: req.user.tenantId,
      clientId,
      clientSecret
    });

    await app.save();
    res.status(201).json({ success: true, data: app });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getDeveloperApps = async (req, res) => {
  try {
    const apps = await DeveloperApplication.find({ developerId: req.user._id });
    res.status(200).json({ success: true, count: apps.length, data: apps });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.generateAPIKey = async (req, res) => {
  try {
    const { name, scopes } = req.body;
    
    
    const { apiKey, secretKey } = await APIManagementService.generateAPIKey(
      req.user._id,
      req.user.tenantId,
      name,
      scopes
    );
    
    res.status(201).json({ 
      success: true, 
      data: apiKey,
      secretKey: secretKey 
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.createWebhook = async (req, res) => {
  try {
    const webhook = await WebhookEngine.createWebhook(
      req.user._id,
      req.user.tenantId,
      req.body
    );
    res.status(201).json({ success: true, data: webhook });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getWebhooks = async (req, res) => {
  try {
    const webhooks = await Webhook.find({ userId: req.user._id });
    res.status(200).json({ success: true, count: webhooks.length, data: webhooks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
