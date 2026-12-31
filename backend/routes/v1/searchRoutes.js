const express = require('express');
const router = express.Router();
const searchController = require('../../controllers/Search/searchController');
const authMiddleware = require('../../middlewares/authMiddleware');


const optionalAuth = (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (token) {
    try {
      req.user = authMiddleware.verifyAccessToken(token);
    } catch (e) {
      // ignore invalid optional token
    }
  }
  next();
};


router.get('/', optionalAuth, searchController.globalSearch);
router.get('/suggestions', searchController.getSuggestions);
router.get('/popular', searchController.getPopularSearches);


router.use(authMiddleware);
router.get('/history', searchController.getSearchHistory);
router.post('/history', searchController.saveSearchHistory);
router.delete('/history/:id', searchController.deleteSearchHistory);
router.get('/recommended', searchController.getRecommended);


const intelligentSearchController = require('../../controllers/searchController');

router.get('/v2', intelligentSearchController.globalSearch);
router.get('/v2/suggestions', intelligentSearchController.getSuggestions);
router.post('/v2/history', intelligentSearchController.saveHistory);
router.get('/v2/recommendations', intelligentSearchController.getRecommendations);
router.get('/v2/analytics', intelligentSearchController.getAnalytics);

router.get('/graph', intelligentSearchController.getKnowledgeGraph);
router.post('/relation', intelligentSearchController.createRelation);

module.exports = router;
