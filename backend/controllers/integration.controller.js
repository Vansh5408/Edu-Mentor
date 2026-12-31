const IntegrationEngine = require('../services/IntegrationEngine');
const PluginManager = require('../services/pluginManager');
const IntegrationUsage = require('../models/IntegrationUsage');
const Integration = require('../models/Integration');

exports.getMarketplaceIntegrations = async (req, res) => {
  try {
    const filters = req.query.category ? { categories: req.query.category } : {};
    const plugins = await PluginManager.getMarketplacePlugins(filters);
    res.status(200).json({ success: true, count: plugins.length, data: plugins });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.installIntegration = async (req, res) => {
  try {
    const { pluginId } = req.body;
    const integration = await IntegrationEngine.installIntegration(
      req.user.tenantId,
      pluginId,
      req.user._id
    );
    res.status(201).json({ success: true, data: integration });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getTenantIntegrations = async (req, res) => {
  try {
    const integrations = await Integration.find({ tenantId: req.user.tenantId })
      .populate('marketplaceIntegrationId', 'name description logo categories version');
    res.status(200).json({ success: true, data: integrations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getIntegrationAnalytics = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const usage = await IntegrationUsage.find({ 
      tenantId: req.user.tenantId,
      date: { $gte: thirtyDaysAgo }
    }).sort({ date: 1 });

    res.status(200).json({ success: true, data: usage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
