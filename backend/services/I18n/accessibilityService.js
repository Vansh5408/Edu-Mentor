const UserPreference = require('../../models/I18n/userPreferenceModel');

const ALLOWED_USER_MODELS = ['Student', 'Teacher', 'Admin', 'Parent'];
const ALLOWED_FONT_SIZES = ['small', 'medium', 'large', 'xlarge'];

const sanitizePreferences = (preferences) => {
  const safe = {};
  if (!preferences || typeof preferences !== 'object' || Array.isArray(preferences)) return safe;

  if (typeof preferences.preferredLanguage === 'string' && preferences.preferredLanguage.trim()) {
    safe.preferredLanguage = preferences.preferredLanguage.trim();
  }

  if (preferences.accessibility && typeof preferences.accessibility === 'object' && !Array.isArray(preferences.accessibility)) {
    const acc = {};
    for (const key of ['highContrast', 'reducedMotion', 'screenReaderOptimized']) {
      if (typeof preferences.accessibility[key] === 'boolean') {
        acc[key] = preferences.accessibility[key];
      }
    }
    if (typeof preferences.accessibility.fontSize === 'string' && ALLOWED_FONT_SIZES.includes(preferences.accessibility.fontSize)) {
      acc.fontSize = preferences.accessibility.fontSize;
    }
    if (Object.keys(acc).length > 0) safe.accessibility = acc;
  }

  if (preferences.captionSettings && typeof preferences.captionSettings === 'object' && !Array.isArray(preferences.captionSettings)) {
    const cap = {};
    if (typeof preferences.captionSettings.showCaptions === 'boolean') {
      cap.showCaptions = preferences.captionSettings.showCaptions;
    }
    if (typeof preferences.captionSettings.captionLanguage === 'string' && preferences.captionSettings.captionLanguage.trim()) {
      cap.captionLanguage = preferences.captionSettings.captionLanguage.trim();
    }
    if (Object.keys(cap).length > 0) safe.captionSettings = cap;
  }

  return safe;
};

class AccessibilityService {
  static async getUserPreferences(userId) {
    if (!userId) return null;
    return UserPreference.findOne({ user: userId });
  }

  static async updateUserPreferences(userId, userModel, preferences) {
    if (!userId) {
      throw new Error('User ID is required');
    }
    const safeUserModel = ALLOWED_USER_MODELS.includes(userModel) ? userModel : 'Student';
    const safePrefs = sanitizePreferences(preferences);
    
    let pref = await UserPreference.findOne({ user: userId });
    
    if (pref) {
      if (safePrefs.preferredLanguage !== undefined) {
        pref.preferredLanguage = safePrefs.preferredLanguage;
      }
      if (safePrefs.accessibility) {
        if (!pref.accessibility) pref.accessibility = {};
        for (const [key, val] of Object.entries(safePrefs.accessibility)) {
          pref.accessibility[key] = val;
        }
      }
      if (safePrefs.captionSettings) {
        if (!pref.captionSettings) pref.captionSettings = {};
        for (const [key, val] of Object.entries(safePrefs.captionSettings)) {
          pref.captionSettings[key] = val;
        }
      }
      await pref.save();
    } else {
      pref = await UserPreference.create({
        user: userId,
        userModel: safeUserModel,
        ...safePrefs
      });
    }

    return pref;
  }
}

module.exports = AccessibilityService;
