const SearchIndex = require('../models/SearchIndex');
const SearchQuery = require('../models/SearchQuery');
const SemanticEmbedding = require('../models/SemanticEmbedding');
const rankingService = require('./rankingService');

class SearchEngine {
    async search(query, userId, filters = {}) {
    const startTime = Date.now();
    
    
    let textResults = await SearchIndex.find({ 
      $text: { $search: query }, 
      status: 'Active',
      ...filters
    }).limit(20);

    
    if (textResults.length === 0) {
        
        
        textResults = await SearchIndex.find({ 
            title: { $regex: query, $options: 'i' },
            status: 'Active',
            ...filters
        }).limit(20);
    }

    
    const rankedResults = await rankingService.rankResults(textResults, userId, query);

    
    const latency = Date.now() - startTime;
    await this.logSearch(query, userId, rankedResults.length, latency);

    return rankedResults;
  }

  async logSearch(query, userId, resultsCount, latencyMs) {
    
    SearchQuery.create({
      userId,
      queryText: query,
      resultsCount,
      latencyMs
    }).catch(err => console.error('Failed to log search query', err));
  }
}

module.exports = new SearchEngine();
