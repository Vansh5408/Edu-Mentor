const express = require('express');
const router = express.Router();
const searchController = require('../../controllers/Search/searchController');
const authMiddleware = require('../../middlewares/authMiddleware');


const optionalAuth = (req, res, next) => {
  const hasBearer = req.headers.authorization && req.headers.authorization.startsWith('Bearer ');
  const hasCookie = req.cookies && req.cookies.accessToken;
  if (!hasBearer && !hasCookie) {
    return next();
  }
  return authMiddleware(req, res, (err) => {
    if (err) {
      req.user = undefined;
    }
    return next();
  });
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
