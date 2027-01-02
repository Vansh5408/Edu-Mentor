const mongoose = require('mongoose');
const searchEngine = require('../services/searchEngine');
const knowledgeGraphEngine = require('../services/knowledgeGraphEngine');
const recommendationEngine = require('../services/recommendationEngine');
const SearchAnalytics = require('../models/SearchAnalytics');
const SearchHistory = require('../models/SearchHistory');

const getUserId = (req) => (req.user ? (req.user.id || req.user._id || null) : null);

exports.globalSearch = async (req, res) => {
  try {
    const { q, filters } = req.query;
    const userId = getUserId(req);

    if (typeof q !== 'string' || !q.trim()) {
      return res.status(400).json({ success: false, error: 'Query parameter "q" must be a non-empty string.' });
    }

    let parsedFilters = {};
    if (filters !== undefined) {
      if (typeof filters !== 'string') {
        return res.status(400).json({ success: false, error: 'Query parameter "filters" must be a valid JSON string.' });
      }
      if (filters.trim()) {
        try {
          parsedFilters = JSON.parse(filters);
        } catch (_err) {
          return res.status(400).json({ success: false, error: 'Malformed JSON in "filters" parameter.' });
        }
        if (!parsedFilters || typeof parsedFilters !== 'object' || Array.isArray(parsedFilters)) {
          return res.status(400).json({ success: false, error: '"filters" must be a JSON object.' });
        }
      }
    }

    const results = await searchEngine.search(q.trim(), userId, parsedFilters);
    
    res.status(200).json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getSuggestions = async (req, res) => {
  try {
    const { q } = req.query;
    if (q === undefined || q === '') {
      return res.status(200).json({ success: true, data: [] });
    }
    if (typeof q !== 'string') {
      return res.status(400).json({ success: false, error: 'Query parameter "q" must be a string.' });
    }
    if (!q.trim()) {
      return res.status(200).json({ success: true, data: [] });
    }
    
    const results = await searchEngine.search(q.trim(), null, {});
    const suggestions = results.slice(0, 5).map(r => r.title);
    res.status(200).json({ success: true, data: suggestions });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.saveHistory = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const { queryText, isVoiceQuery } = req.body || {};
    if (typeof queryText !== 'string' || !queryText.trim()) {
      return res.status(400).json({ success: false, error: 'queryText must be a non-empty string.' });
    }

    await SearchHistory.findOneAndUpdate(
      { userId },
      { $push: { queries: { queryText: queryText.trim(), isVoiceQuery: Boolean(isVoiceQuery), searchedAt: new Date() } } },
      { upsert: true, returnDocument: 'after' }
    );
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getRecommendations = async (req, res) => {
  try {
    const { nodeId } = req.query;
    if (typeof nodeId !== 'string' || !mongoose.Types.ObjectId.isValid(nodeId)) {
      return res.status(400).json({ success: false, error: 'Valid nodeId required' });
    }
    const recommendations = await recommendationEngine.getRecommendations(nodeId);
    res.status(200).json({ success: true, data: recommendations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getKnowledgeGraph = async (req, res) => {
  try {
    const { nodeId } = req.query;
    if (typeof nodeId !== 'string' || !mongoose.Types.ObjectId.isValid(nodeId)) {
      return res.status(400).json({ success: false, error: 'Valid nodeId required' });
    }
    const graph = await knowledgeGraphEngine.getTopicMap(new mongoose.Types.ObjectId(nodeId));
    res.status(200).json({ success: true, data: graph });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.createRelation = async (req, res) => {
  try {
    const { sourceNodeId, targetNodeId, relationType, weight } = req.body || {};
    if (typeof sourceNodeId !== 'string' || !mongoose.Types.ObjectId.isValid(sourceNodeId)) {
      return res.status(400).json({ success: false, error: 'Valid sourceNodeId required' });
    }
    if (typeof targetNodeId !== 'string' || !mongoose.Types.ObjectId.isValid(targetNodeId)) {
      return res.status(400).json({ success: false, error: 'Valid targetNodeId required' });
    }
    if (typeof relationType !== 'string' || !relationType.trim()) {
      return res.status(400).json({ success: false, error: 'relationType must be a non-empty string' });
    }
    const safeWeight = weight !== undefined ? Number(weight) : 1.0;
    if (!Number.isFinite(safeWeight)) {
      return res.status(400).json({ success: false, error: 'weight must be a finite number' });
    }

    const relation = await knowledgeGraphEngine.createRelationship(
      sourceNodeId,
      targetNodeId,
      relationType.trim(),
      safeWeight
    );
    res.status(201).json({ success: true, data: relation });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const analytics = await SearchAnalytics.find().sort({ date: -1 }).limit(30);
    res.status(200).json({ success: true, data: analytics });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
