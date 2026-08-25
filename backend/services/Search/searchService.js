const SearchIndex = require('../../models/Search/searchIndexModel');
const SearchHistory = require('../../models/Search/searchHistoryModel');

class SearchService {
    static async globalSearch({ query, filters = {}, sortBy, page = 1, limit = 10, user }) {
    const skip = (page - 1) * limit;

    
    const matchQuery = {};

    
    if (query) {
      matchQuery.$text = { $search: query };
    }

    
    if (filters.entityType) matchQuery.entityType = filters.entityType;
    if (filters.subject) matchQuery.subject = filters.subject;
    if (filters.className) matchQuery.className = filters.className;
    if (filters.difficulty) matchQuery.difficulty = filters.difficulty;
    if (filters.language) matchQuery.language = filters.language;
    if (filters.rating) matchQuery.rating = { $gte: Number(filters.rating) };

    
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
        
        if (query) {
          sortQuery = { score: { $meta: "textScore" } };
        } else {
          sortQuery = { popularity: -1 }; 
        }
        break;
    }

    
    const projection = query ? { score: { $meta: "textScore" } } : {};

    const [results, totalCount] = await Promise.all([
      SearchIndex.find(matchQuery, projection)
        .sort(sortQuery)
        .skip(skip)
        .limit(limit)
        .lean(),
      SearchIndex.countDocuments(matchQuery)
    ]);

    
    if (user && user._id && query) {
      this.saveSearchHistory(user._id, user.role || 'Student', query, filters, totalCount).catch(err => {
        console.error('Error saving search history:', err);
      });
    }

    return {
      results,
      pagination: {
        total: totalCount,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(totalCount / limit)
      }
    };
  }

    static async getSuggestions(query, limit = 5) {
    if (!query) return [];

    const regex = new RegExp(query, 'i');
    
    const results = await SearchIndex.find({ title: regex }, { title: 1, entityType: 1, _id: 0 })
      .sort({ popularity: -1 })
      .limit(limit)
      .lean();

    return results.map(r => ({ text: r.title, type: r.entityType }));
  }

    static async getPopularSearches(limit = 10) {
    const popular = await SearchHistory.aggregate([
      {
        $group: {
          _id: { $toLower: "$query" },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: Number(limit) }
    ]);

    return popular.map(p => p._id);
  }

    static async saveSearchHistory(userId, userModel, query, filters, resultCount) {
    
    const lastSearch = await SearchHistory.findOne({ user: userId }).sort({ createdAt: -1 });
    if (lastSearch && lastSearch.query.toLowerCase() === query.toLowerCase()) {
      return; 
    }

    await SearchHistory.create({
      user: userId,
      userModel: userModel,
      query,
      filters,
      resultCount
    });
  }

    static async getSearchHistory(userId, limit = 5) {
    const history = await SearchHistory.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .select('_id query filters createdAt')
      .lean();
    return history;
  }
  
    static async clearSearchHistory(userId, id = null) {
      if (id) {
          await SearchHistory.findOneAndDelete({ _id: id, user: userId });
      } else {
          await SearchHistory.deleteMany({ user: userId });
      }
  }
}

module.exports = SearchService;
