const searchEngine = require('../services/searchEngine');
const knowledgeGraphEngine = require('../services/knowledgeGraphEngine');
const recommendationEngine = require('../services/recommendationEngine');
const SearchAnalytics = require('../models/SearchAnalytics');
const SearchHistory = require('../models/SearchHistory');

exports.globalSearch = async (req, res) => {
  try {
    const { q, filters } = req.query;
    const userId = req.user ? req.user.id : '000000000000000000000000'; 
    
    if (!q) return res.status(400).json({ success: false, error: 'Query parameter "q" is required.' });
    
    const parsedFilters = filters ? JSON.parse(filters) : {};
    const results = await searchEngine.search(q, userId, parsedFilters);
    
    res.status(200).json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getSuggestions = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(200).json({ success: true, data: [] });
    
    const results = await searchEngine.search(q, null, {});
    const suggestions = results.slice(0, 5).map(r => r.title);
    res.status(200).json({ success: true, data: suggestions });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.saveHistory = async (req, res) => {
  try {
    const { queryText, isVoiceQuery } = req.body;
    const userId = req.user ? req.user.id : '000000000000000000000000';

    await SearchHistory.findOneAndUpdate(
      { userId },
      { $push: { queries: { queryText, isVoiceQuery, searchedAt: new Date() } } },
      { upsert: true, new: true }
    );
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getRecommendations = async (req, res) => {
  try {
    const { nodeId } = req.query;
    if (!nodeId) return res.status(400).json({ success: false, error: 'nodeId required' });
    const recommendations = await recommendationEngine.getRecommendations(nodeId);
    res.status(200).json({ success: true, data: recommendations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getKnowledgeGraph = async (req, res) => {
  try {
    const { nodeId } = req.query;
    if (!nodeId) return res.status(400).json({ success: false, error: 'nodeId required' });
    const graph = await knowledgeGraphEngine.getTopicMap(nodeId);
    res.status(200).json({ success: true, data: graph });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.createRelation = async (req, res) => {
  try {
    const { sourceNodeId, targetNodeId, relationType, weight } = req.body;
    const relation = await knowledgeGraphEngine.createRelationship(sourceNodeId, targetNodeId, relationType, weight);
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
