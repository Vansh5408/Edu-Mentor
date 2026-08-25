const express = require('express');
const router = express.Router();
const mobileController = require('../../controllers/mobileController');
const authMiddleware = require('../../middlewares/authMiddleware');


router.get('/config', mobileController.getMobileConfig);


router.use(authMiddleware);

router.post('/register-device', mobileController.registerDevice);
router.delete('/device/:id', mobileController.removeDevice);
router.post('/sync', mobileController.syncOfflineData);
router.get('/notifications', mobileController.getNotifications);

module.exports = router;
