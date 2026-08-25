const SearchPreference = require('../../models/Search/searchPreferenceModel');
const SearchIndex = require('../../models/Search/searchIndexModel');

class PersonalizationService {
    static async getRecommended(userId, userModel, limit = 10) {
    const prefs = await SearchPreference.findOne({ user: userId }).lean();
    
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
      .limit(Number(limit))
      .lean();
      
    
    if (results.length < limit) {
      const remaining = limit - results.length;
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
    return await SearchPreference.findOneAndUpdate(
      { user: userId },
      { user: userId, userModel: userModel, ...preferences },
      { upsert: true, new: true }
    );
  }
}

module.exports = PersonalizationService;
