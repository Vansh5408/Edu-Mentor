const SearchPreference = require('../../models/Search/searchPreferenceModel');
const SearchIndex = require('../../models/Search/searchIndexModel');

const ALLOWED_USER_MODELS = ['Student', 'Teacher', 'Admin', 'Parent'];
const ALLOWED_ARRAY_FIELDS = ['preferredSubjects', 'preferredClasses', 'weakSubjects', 'strongSubjects'];

const sanitizePreferences = (preferences) => {
  const safe = {};
  if (!preferences || typeof preferences !== 'object' || Array.isArray(preferences)) return safe;
  for (const field of ALLOWED_ARRAY_FIELDS) {
    if (Array.isArray(preferences[field])) {
      safe[field] = preferences[field].filter((v) => typeof v === 'string' && v.trim()).map((v) => v.trim());
    }
  }
  if (typeof preferences.preferredLanguage === 'string' && preferences.preferredLanguage.trim()) {
    safe.preferredLanguage = preferences.preferredLanguage.trim();
  }
  return safe;
};

class PersonalizationService {
    static async getRecommended(userId, userModel, limit = 10) {
    const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const prefs = userId ? await SearchPreference.findOne({ user: userId }).lean() : null;
    
    const query = {};
    if (prefs) {
      const $or = [];
      if (prefs.preferredSubjects && prefs.preferredSubjects.length > 0) {
        $or.push({ subject: { $in: prefs.preferredSubjects } });
      }
      if (prefs.weakSubjects && prefs.weakSubjects.length > 0) {
        $or.push({ subject: { $in: prefs.weakSubjects }, difficulty: 'Beginner' });
      }
      if (prefs.preferredClasses && prefs.preferredClasses.length > 0) {
        $or.push({ className: { $in: prefs.preferredClasses } });
      }
      
      if ($or.length > 0) {
        query.$or = $or;
      }
    }

    
    const results = await SearchIndex.find(query)
      .sort({ popularity: -1, rating: -1 })
      .limit(safeLimit)
      .lean();
      
    
    if (results.length < safeLimit) {
      const remaining = safeLimit - results.length;
      const excludeIds = results.map(r => r._id);
      
      const popularFallback = await SearchIndex.find({ _id: { $nin: excludeIds } })
        .sort({ popularity: -1 })
        .limit(remaining)
        .lean();
        
      return [...results, ...popularFallback];
    }

    return results;
  }

    static async updatePreferences(userId, userModel, preferences) {
    if (!userId) {
      throw new Error('User ID is required');
    }
    const safeUserModel = ALLOWED_USER_MODELS.includes(userModel) ? userModel : 'Student';
    const safePrefs = sanitizePreferences(preferences);

    return await SearchPreference.findOneAndUpdate(
      { user: userId },
      { $set: { user: userId, userModel: safeUserModel, ...safePrefs } },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );
  }
}

module.exports = PersonalizationService;
