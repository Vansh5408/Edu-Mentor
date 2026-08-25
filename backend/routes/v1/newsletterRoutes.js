const express = require('express');
const router = express.Router();
const newsletterController = require('../../controllers/newsletterController');
const { protect, authorize } = require('../../middlewares/authMiddleware');


router.post('/subscribe', newsletterController.subscribe);
router.post('/unsubscribe', newsletterController.unsubscribe);


router.use(protect);
router.use(authorize('Admin'));
router.get('/', newsletterController.getSubscribers);

module.exports = router;
