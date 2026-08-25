const SearchPreference = require('../models/SearchPreference');
const SearchHistory = require('../models/SearchHistory');

class RankingService {
    async rankResults(results, userId, queryText) {
    if (!results || results.length === 0) return [];
    
    let preferences = null;
    let history = null;

    if (userId) {
       preferences = await SearchPreference.findOne({ userId });
       history = await SearchHistory.findOne({ userId });
    }

    
    const ranked = [...results];

    ranked.sort((a, b) => {
       let scoreA = a.popularityScore + (a.qualityScore * 1.5);
       let scoreB = b.popularityScore + (b.qualityScore * 1.5);

       
       if (preferences) {
           if (preferences.contentPreferences.includes(a.docType)) scoreA += 10;
           if (preferences.contentPreferences.includes(b.docType)) scoreB += 10;
       }

       return scoreB - scoreA;
    });

    return ranked;
  }
}

module.exports = new RankingService();
