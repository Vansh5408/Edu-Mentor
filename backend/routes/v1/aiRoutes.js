const express = require('express');
const router = express.Router();
const aiController = require('../../controllers/aiController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');


router.use(verifyToken);
router.use(roleMiddleware(['Student']));

router.get('/conversations', asyncWrapper(aiController.getConversations));
router.get('/conversations/:id', asyncWrapper(aiController.getConversationDetails));
router.post('/chat', asyncWrapper(aiController.sendMessage));

router.post('/study-plan', asyncWrapper(aiController.generateStudyPlan));
router.post('/revision-notes', asyncWrapper(aiController.generateRevisionNotes));

module.exports = router;
