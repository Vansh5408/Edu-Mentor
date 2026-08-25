const express = require('express');
const router = express.Router();
const aiCopilotController = require('../../controllers/aiCopilotController');
const { protect } = require('../../middlewares/authMiddleware');

router.use(protect);

router.post('/chat', aiCopilotController.streamChat);
router.get('/conversations', aiCopilotController.getConversations);
router.get('/conversations/:id', aiCopilotController.getConversationDetails);

router.post('/tasks', aiCopilotController.executeTask);
router.get('/prompts', aiCopilotController.getPrompts);
router.get('/usage', aiCopilotController.getUsage);

module.exports = router;
