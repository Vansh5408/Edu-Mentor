const express = require('express');
const router = express.Router();
const pwaController = require('../../controllers/pwaController');
const { protect } = require('../../middlewares/authMiddleware');


router.get('/version', pwaController.getAppVersion);
router.get('/vapid-public-key', pwaController.getVapidPublicKey);


router.use(protect);
router.post('/subscribe', pwaController.subscribePush);

module.exports = router;
