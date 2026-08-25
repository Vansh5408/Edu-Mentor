const Integration = require('../models/Integration');
const Plugin = require('../models/Plugin');
const IntegrationUsage = require('../models/IntegrationUsage');

class IntegrationEngine {
    async installIntegration(tenantId, pluginId, addedBy) {
    const plugin = await Plugin.findById(pluginId);
    if (!plugin) throw new Error('Plugin not found');

    const existingIntegration = await Integration.findOne({ tenantId, marketplaceIntegrationId: pluginId });
    if (existingIntegration) throw new Error('Integration already installed');

    const integration = new Integration({
      tenantId,
      provider: plugin.name,
      marketplaceIntegrationId: plugin._id,
      version: plugin.version,
      status: 'Pending Configuration',
      addedBy
    });

    await integration.save();
    return integration;
  }

    async toggleIntegrationStatus(tenantId, integrationId, status) {
    const validStatuses = ['Active', 'Disconnected', 'Pending Configuration'];
    if (!validStatuses.includes(status)) throw new Error('Invalid status');

    const integration = await Integration.findOneAndUpdate(
      { _id: integrationId, tenantId },
      { status },
      { new: true }
    );
    
    if (!integration) throw new Error('Integration not found');
    return integration;
  }

    async configureIntegration(tenantId, integrationId, configData, credentialsData) {
    const updateData = {};
    if (configData) updateData['credentials.config'] = configData;
    if (credentialsData) {
      if (credentialsData.accessToken) updateData['credentials.accessToken'] = credentialsData.accessToken;
      if (credentialsData.refreshToken) updateData['credentials.refreshToken'] = credentialsData.refreshToken;
      if (credentialsData.apiKey) updateData['credentials.apiKey'] = credentialsData.apiKey;
    }
    
    updateData.status = 'Active';

    const integration = await Integration.findOneAndUpdate(
      { _id: integrationId, tenantId },
      { $set: updateData },
      { new: true }
    );

    if (!integration) throw new Error('Integration not found');
    return integration;
  }

    async logUsage(tenantId, integrationId, metrics) {
    const date = new Date();
    date.setHours(0, 0, 0, 0); 

    const update = { $inc: {} };
    if (metrics.apiRequests) update.$inc.apiRequests = metrics.apiRequests;
    if (metrics.failedApiRequests) update.$inc.failedApiRequests = metrics.failedApiRequests;
    if (metrics.webhookDeliveries) update.$inc.webhookDeliveries = metrics.webhookDeliveries;
    
    await IntegrationUsage.findOneAndUpdate(
      { tenantId, integrationId, date },
      update,
      { upsert: true, new: true }
    );
  }

    async removeIntegration(tenantId, integrationId) {
    const integration = await Integration.findOneAndDelete({ _id: integrationId, tenantId });
    if (!integration) throw new Error('Integration not found');
    return integration;
  }
}

module.exports = new IntegrationEngine();
