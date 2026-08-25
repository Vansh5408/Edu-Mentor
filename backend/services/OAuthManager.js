const OAuthConnection = require('../models/OAuthConnection');
const DeveloperApplication = require('../models/DeveloperApplication');

class OAuthManager {
    async getAuthorizationUrl(clientId, redirectUri, scopes) {
    const app = await DeveloperApplication.findOne({ clientId, status: 'Active' });
    if (!app) throw new Error('Invalid or inactive client ID');
    
    if (!app.redirectUris.includes(redirectUri)) {
      throw new Error('Redirect URI mismatch');
    }

    
    
    const state = Math.random().toString(36).substring(7);
    return `/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scopes}&state=${state}`;
  }

    async exchangeCodeForToken(clientId, clientSecret, code) {
    const app = await DeveloperApplication.findOne({ clientId, clientSecret, status: 'Active' });
    if (!app) throw new Error('Invalid client credentials');

    
    const accessToken = 'edu_at_' + Math.random().toString(36).substring(2) + Date.now();
    const refreshToken = 'edu_rt_' + Math.random().toString(36).substring(2) + Date.now();
    
    return {
      accessToken,
      refreshToken,
      expiresIn: 3600 
    };
  }

    async saveConnection(tenantId, userId, clientId, tokenData, scopes) {
    const app = await DeveloperApplication.findOne({ clientId });
    if (!app) throw new Error('Application not found');

    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + (tokenData.expiresIn || 3600));

    const connection = await OAuthConnection.findOneAndUpdate(
      { tenantId, userId, developerApplicationId: app._id },
      {
        accessToken: tokenData.accessToken,
        refreshToken: tokenData.refreshToken,
        expiresAt,
        scopes,
        status: 'Active',
        lastUsedAt: new Date()
      },
      { upsert: true, new: true }
    );

    return connection;
  }

    async revokeConnection(tenantId, connectionId) {
    const connection = await OAuthConnection.findOneAndUpdate(
      { _id: connectionId, tenantId },
      { status: 'Revoked', accessToken: null, refreshToken: null },
      { new: true }
    );
    
    if (!connection) throw new Error('Connection not found');
    return connection;
  }

    async getTenantConnections(tenantId) {
    return await OAuthConnection.find({ tenantId, status: 'Active' })
      .populate('developerApplicationId', 'name description websiteUrl logo');
  }
}

module.exports = new OAuthManager();
