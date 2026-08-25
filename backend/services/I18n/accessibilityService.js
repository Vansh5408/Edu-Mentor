const UserPreference = require('../../models/I18n/userPreferenceModel');

class AccessibilityService {
  static async getUserPreferences(userId) {
    return UserPreference.findOne({ user: userId });
  }

  static async updateUserPreferences(userId, userModel, preferences) {
    
    let pref = await UserPreference.findOne({ user: userId });
    
    if (pref) {
      if (preferences.preferredLanguage) pref.preferredLanguage = preferences.preferredLanguage;
      if (preferences.accessibility) pref.accessibility = { ...pref.accessibility, ...preferences.accessibility };
      if (preferences.captionSettings) pref.captionSettings = { ...pref.captionSettings, ...preferences.captionSettings };
      await pref.save();
    } else {
      pref = await UserPreference.create({
        user: userId,
        userModel: userModel,
        ...preferences
      });
    }

    return pref;
  }
}

module.exports = AccessibilityService;
