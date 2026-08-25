const express = require('express');
const router = express.Router();
const personalizationController = require('../../controllers/personalizationController');
const authMiddleware = require('../../middlewares/authMiddleware');

router.use(authMiddleware);


router.get('/profile', personalizationController.getProfile);
router.post('/simulate', personalizationController.simulateAssessment); 


router.get('/gaps', personalizationController.getKnowledgeGaps);
router.get('/recommendations', personalizationController.getRecommendations);


router.get('/path', personalizationController.getLearningPath);
router.post('/revision', personalizationController.generateRevisionPlan);

module.exports = router;
