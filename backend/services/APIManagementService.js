const APIKey = require('../models/APIKey');
const IntegrationUsage = require('../models/IntegrationUsage');
const crypto = require('crypto');

class APIManagementService {
    async generateAPIKey(userId, tenantId, name, scopes = [], expiresAt = null) {
    const rawKey = crypto.randomBytes(32).toString('hex');
    const prefix = 'edu_live_' + crypto.randomBytes(4).toString('hex');
    const fullKey = `${prefix}.${rawKey}`;
    
    
    const keyHash = this._hashKey(fullKey);

    const apiKey = new APIKey({
      name,
      userId,
      tenantId,
      keyHash,
      prefix,
      scopes,
      expiresAt,
      status: 'Active'
    });

    await apiKey.save();

    
    return {
      apiKey: apiKey,
      secretKey: fullKey
    };
  }

    async validateAPIKey(keyString) {
    if (!keyString || !keyString.includes('.')) return null;

    const keyHash = this._hashKey(keyString);
    
    const apiKey = await APIKey.findOne({ keyHash, status: 'Active' });
    if (!apiKey) return null;

    if (apiKey.expiresAt && apiKey.expiresAt < new Date()) {
      apiKey.status = 'Revoked';
      await apiKey.save();
      return null;
    }

    return apiKey;
  }

    async revokeAPIKey(keyId, userId) {
    const apiKey = await APIKey.findOneAndUpdate(
      { _id: keyId, userId },
      { status: 'Revoked' },
      { new: true }
    );
    if (!apiKey) throw new Error('API Key not found or unauthorized');
    return apiKey;
  }

    async logUsageAndCheckRateLimit(tenantId, success = true) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);

    const update = { $inc: {} };
    if (success) update.$inc.apiRequests = 1;
    else update.$inc.failedApiRequests = 1;

    await IntegrationUsage.findOneAndUpdate(
      { tenantId, date },
      update,
      { upsert: true }
    );
    
    
    
    return true;
  }

  _hashKey(key) {
    return crypto.createHash('sha256').update(key).digest('hex');
  }
}

module.exports = new APIManagementService();
