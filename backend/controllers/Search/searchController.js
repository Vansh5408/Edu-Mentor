const SearchService = require('../../services/Search/searchService');
const PersonalizationService = require('../../services/Search/personalizationService');

exports.globalSearch = async (req, res, next) => {
  try {
    const { query, entityType, subject, className, difficulty, language, rating, sortBy, page, limit } = req.query;
    
    const filters = {};
    if (entityType) filters.entityType = entityType;
    if (subject) filters.subject = subject;
    if (className) filters.className = className;
    if (difficulty) filters.difficulty = difficulty;
    if (language) filters.language = language;
    if (rating) filters.rating = rating;

    
    
    const user = req.user ? { _id: req.user.id, role: req.user.role } : null;

    const result = await SearchService.globalSearch({
      query,
      filters,
      sortBy,
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 10,
      user
    });

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

exports.getSuggestions = async (req, res, next) => {
  try {
    const { query } = req.query;
    const limit = parseInt(req.query.limit) || 5;

    const suggestions = await SearchService.getSuggestions(query, limit);

    res.status(200).json({
      success: true,
      data: suggestions
    });
  } catch (error) {
    next(error);
  }
};

exports.getPopularSearches = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const popular = await SearchService.getPopularSearches(limit);

    res.status(200).json({
      success: true,
      data: popular
    });
  } catch (error) {
    next(error);
  }
};

exports.getSearchHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 5;
    
    const history = await SearchService.getSearchHistory(userId, limit);

    res.status(200).json({
      success: true,
      data: history
    });
  } catch (error) {
    next(error);
  }
};

exports.saveSearchHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { query, filters, resultCount } = req.body;
    
    await SearchService.saveSearchHistory(userId, req.user.role || 'Student', query, filters, resultCount);

    res.status(201).json({
      success: true,
      message: 'Search history saved'
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteSearchHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    
    await SearchService.clearSearchHistory(userId, id);

    res.status(200).json({
      success: true,
      message: 'Search history deleted'
    });
  } catch (error) {
    next(error);
  }
};

exports.getRecommended = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 10;
    
    const recommended = await PersonalizationService.getRecommended(userId, req.user.role || 'Student', limit);
    
    res.status(200).json({
      success: true,
      data: recommended
    });
  } catch (error) {
    next(error);
  }
};
