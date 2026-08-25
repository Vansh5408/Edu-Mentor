const express = require('express');
const router = express.Router();
const libraryController = require('../../controllers/libraryController');
const authMiddleware = require('../../middlewares/authMiddleware');

router.use(authMiddleware);


router.post('/resources', libraryController.uploadResource);
router.get('/resources/:id', libraryController.getResourceDetails);


router.get('/search', libraryController.searchResources);
router.get('/recommendations', libraryController.getRecommendations);


router.post('/bookmark', libraryController.bookmarkResource);
router.get('/collections', libraryController.getCollections);


router.get('/articles', libraryController.getKnowledgeArticles);

module.exports = router;
