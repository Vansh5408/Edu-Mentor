const ConsentRecord = require('../models/ConsentRecord');
const UserPrivacyPreference = require('../models/UserPrivacyPreference');
const DataAccessRequest = require('../models/DataAccessRequest');

class PrivacyEngine {
    async checkConsent(userId, consentType) {
    const consent = await ConsentRecord.findOne({
      userId,
      consentType,
      status: 'Granted',
      $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: new Date() } }]
    }).sort({ createdAt: -1 });

    return !!consent;
  }

    async createDataAccessRequest(userId, requestType, details) {
    const request = new DataAccessRequest({
      userId,
      requestType,
      details,
      status: 'Pending'
    });
    
    await request.save();
    return request;
  }

    async getPreferences(userId) {
    let prefs = await UserPrivacyPreference.findOne({ userId });
    if (!prefs) {
      prefs = new UserPrivacyPreference({ userId });
      await prefs.save();
    }
    return prefs;
  }
}

module.exports = new PrivacyEngine();
