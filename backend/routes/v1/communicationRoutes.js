const express = require('express');
const router = express.Router();
const communicationController = require('../../controllers/communicationController');
const authMiddleware = require('../../middlewares/authMiddleware');

router.use(authMiddleware);


router.post('/chat/conversations', communicationController.createConversation);
router.get('/chat/conversations', communicationController.getConversations);
router.post('/chat/messages', communicationController.sendMessage);
router.get('/chat/messages/:id', communicationController.getMessageHistory);


router.post('/classroom/create', communicationController.createClassroom);

router.post('/meeting/start', communicationController.startMeeting);
router.get('/recordings', communicationController.getRecordings);


router.post('/whiteboard/session', communicationController.createWhiteboardSession);

module.exports = router;
