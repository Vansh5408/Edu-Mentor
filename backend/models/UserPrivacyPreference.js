const mongoose = require('mongoose');

const userPrivacyPreferenceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  profileVisibility: { type: String, enum: ['Public', 'Organization', 'Private'], default: 'Private' },
  communicationPreferences: {
    emailMarketing: { type: Boolean, default: false },
    smsNotifications: { type: Boolean, default: false },
    systemAlerts: { type: Boolean, default: true }
  },
  dataSharingPreferences: {
    thirdPartyAnalytics: { type: Boolean, default: false },
    researchParticipation: { type: Boolean, default: false }
  },
  aiPersonalizationSettings: {
    allowAITraining: { type: Boolean, default: false },
    allowPersonalizedRecommendations: { type: Boolean, default: true }
  }
}, { timestamps: true });

module.exports = mongoose.models.UserPrivacyPreference || mongoose.model('UserPrivacyPreference', userPrivacyPreferenceSchema);
