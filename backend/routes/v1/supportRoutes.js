const express = require('express');
const router = express.Router();
const supportController = require('../../controllers/supportController');
const authMiddleware = require('../../middlewares/authMiddleware');

router.use(authMiddleware);


router.post('/tickets', supportController.createTicket);
router.get('/tickets', supportController.getTickets);
router.get('/tickets/:id', supportController.getTicketDetails);
router.put('/status/:id', supportController.updateStatus);


router.post('/messages', supportController.replyTicket);


router.get('/health', supportController.getHealthScore);


router.get('/knowledge', supportController.getKnowledgeArticles);

module.exports = router;
