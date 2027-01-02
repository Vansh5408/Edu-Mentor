const mongoose = require('mongoose');
const SearchIndex = require('../models/SearchIndex');
const SearchQuery = require('../models/SearchQuery');
const rankingService = require('./rankingService');
const logger = require('../utils/logger');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ALLOWED_DOC_TYPES = ['Course', 'Lesson', 'Video', 'Book', 'Question', 'Assignment', 'User', 'Community', 'Document'];

const buildSafeFilters = (filters) => {
  const safe = { status: 'Active' };
  if (!filters || typeof filters !== 'object' || Array.isArray(filters)) return safe;

  if (typeof filters.docType === 'string' && ALLOWED_DOC_TYPES.includes(filters.docType)) {
    safe.docType = filters.docType;
  }
  if (typeof filters.authorId === 'string' && mongoose.Types.ObjectId.isValid(filters.authorId)) {
    safe.authorId = filters.authorId;
  }
  if (typeof filters.organizationId === 'string' && mongoose.Types.ObjectId.isValid(filters.organizationId)) {
    safe.organizationId = filters.organizationId;
  }
  if (typeof filters.keywords === 'string' && filters.keywords.trim()) {
    safe.keywords = filters.keywords.trim();
  }
  return safe;
};

class SearchEngine {
    async search(query, userId, filters = {}) {
    if (typeof query !== 'string' || !query.trim()) {
      return [];
    }
    const safeQuery = query.trim();
    const safeFilters = buildSafeFilters(filters);
    const startTime = Date.now();
    
    
    let textResults = await SearchIndex.find({ 
      $text: { $search: safeQuery }, 
      ...safeFilters
    }).limit(20);

    
    if (textResults.length === 0) {
        
        
        textResults = await SearchIndex.find({ 
            title: { $regex: escapeRegex(safeQuery), $options: 'i' },
            ...safeFilters
        }).limit(20);
    }

    
    const rankedResults = await rankingService.rankResults(textResults, userId, safeQuery);

    
    const latency = Date.now() - startTime;
    await this.logSearch(safeQuery, userId, rankedResults.length, latency);

    return rankedResults;
  }

  async logSearch(query, userId, resultsCount, latencyMs) {
    const payload = {
      queryText: query,
      resultsCount,
      latencyMs
    };
    if (userId) payload.userId = userId;
    SearchQuery.create(payload).catch(err => logger.error('Failed to log search query', err));
  }
}

module.exports = new SearchEngine();
