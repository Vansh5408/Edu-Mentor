const mongoose = require('mongoose');
const SearchIndex = require('../../models/Search/searchIndexModel');
const SearchHistory = require('../../models/Search/searchHistoryModel');
const logger = require('../../utils/logger');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ALLOWED_USER_MODELS = ['Student', 'Teacher', 'Admin', 'Parent'];
const ALLOWED_STRING_FILTERS = ['entityType', 'subject', 'className', 'difficulty', 'language'];

const sanitizeFilters = (filters) => {
  const safe = {};
  if (!filters || typeof filters !== 'object' || Array.isArray(filters)) return safe;
  for (const key of ALLOWED_STRING_FILTERS) {
    if (typeof filters[key] === 'string' && filters[key].trim()) {
      safe[key] = filters[key].trim();
    }
  }
  if (filters.rating !== undefined && filters.rating !== '') {
    const rating = Number(filters.rating);
    if (Number.isFinite(rating)) {
      safe.rating = String(rating);
    }
  }
  return safe;
};

class SearchService {
    static async globalSearch({ query, filters = {}, sortBy, page = 1, limit = 10, user }) {
    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (safePage - 1) * safeLimit;

    const safeQuery = typeof query === 'string' ? query.trim() : '';
    const safeFilters = filters && typeof filters === 'object' && !Array.isArray(filters) ? filters : {};

    const matchQuery = {};

    if (safeQuery) {
      matchQuery.$text = { $search: safeQuery };
    }

    for (const key of ALLOWED_STRING_FILTERS) {
      if (typeof safeFilters[key] === 'string' && safeFilters[key].trim()) {
        matchQuery[key] = safeFilters[key].trim();
      }
    }
    if (safeFilters.rating !== undefined && safeFilters.rating !== '') {
      const ratingNum = Number(safeFilters.rating);
      if (Number.isFinite(ratingNum)) {
        matchQuery.rating = { $gte: ratingNum };
      }
    }

    
    let sortQuery = {};
    switch (sortBy) {
      case 'newest':
        sortQuery = { createdAt: -1 };
        break;
      case 'popular':
        sortQuery = { popularity: -1 };
        break;
      case 'highest_rated':
        sortQuery = { rating: -1 };
        break;
      case 'relevance':
      default:
        
        if (safeQuery) {
          sortQuery = { score: { $meta: "textScore" } };
        } else {
          sortQuery = { popularity: -1 }; 
        }
        break;
    }

    
    const projection = safeQuery ? { score: { $meta: "textScore" } } : {};

    const [results, totalCount] = await Promise.all([
      SearchIndex.find(matchQuery, projection)
        .sort(sortQuery)
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      SearchIndex.countDocuments(matchQuery)
    ]);

    
    if (user && user._id && safeQuery) {
      this.saveSearchHistory(user._id, user.role || 'Student', safeQuery, safeFilters, totalCount).catch(err => {
        logger.error('Error saving search history:', err);
      });
    }

    return {
      results,
      pagination: {
        total: totalCount,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(totalCount / safeLimit)
      }
    };
  }

    static async getSuggestions(query, limit = 5) {
    if (typeof query !== 'string' || !query.trim()) return [];

    const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 5));
    const regex = new RegExp(escapeRegex(query.trim()), 'i');
    
    const results = await SearchIndex.find({ title: regex }, { title: 1, entityType: 1, _id: 0 })
      .sort({ popularity: -1 })
      .limit(safeLimit)
      .lean();

    return results.map(r => ({ text: r.title, type: r.entityType }));
  }

    static async getPopularSearches(limit = 10) {
    const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const popular = await SearchHistory.aggregate([
      {
        $group: {
          _id: { $toLower: "$query" },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: safeLimit }
    ]);

    return popular.map(p => p._id);
  }

    static async saveSearchHistory(userId, userModel, query, filters, resultCount) {
    if (!userId || typeof query !== 'string' || !query.trim()) return;
    const trimmedQuery = query.trim();
    const safeUserModel = ALLOWED_USER_MODELS.includes(userModel) ? userModel : 'Student';
    const safeFilters = sanitizeFilters(filters);
    const safeResultCount = Number.isFinite(Number(resultCount)) ? Math.max(0, Number(resultCount)) : 0;

    const lastSearch = await SearchHistory.findOne({ user: userId }).sort({ createdAt: -1 });
    if (lastSearch && lastSearch.query.toLowerCase() === trimmedQuery.toLowerCase()) {
      return; 
    }

    await SearchHistory.create({
      user: userId,
      userModel: safeUserModel,
      query: trimmedQuery,
      filters: safeFilters,
      resultCount: safeResultCount
    });
  }

    static async getSearchHistory(userId, limit = 5) {
    if (!userId) return [];
    const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 5));
    const history = await SearchHistory.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(safeLimit)
      .select('_id query filters createdAt')
      .lean();
    return history;
  }
  
    static async clearSearchHistory(userId, id = null) {
      if (!userId) return;
      if (id) {
          if (!mongoose.Types.ObjectId.isValid(id)) return;
          await SearchHistory.findOneAndDelete({ _id: id, user: userId });
      } else {
          await SearchHistory.deleteMany({ user: userId });
      }
  }
}

module.exports = SearchService;
