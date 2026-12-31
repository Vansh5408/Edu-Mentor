const express = require('express');
const router = express.Router();
const aiopsController = require('../../controllers/aiopsController');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(verifyToken, roleMiddleware(['Admin', 'SuperAdmin']));

router.post('/models', aiopsController.registerModel);
router.get('/services', aiopsController.getServices);
router.post('/prompts', aiopsController.createPrompt);
router.get('/usage', aiopsController.getUsageMetrics);
router.get('/evaluation', aiopsController.getEvaluations);
router.post('/policy', aiopsController.createPolicy);
router.get('/dashboard', aiopsController.getDashboard);

module.exports = router;
