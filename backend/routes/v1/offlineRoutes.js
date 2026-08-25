const express = require('express');
const router = express.Router();
const offlineController = require('../../controllers/offlineController');
const { protect } = require('../../middlewares/authMiddleware'); 


router.use(protect);


router.get('/content', offlineController.getAvailableContent);


router.post('/download', offlineController.createDownloadRequest);


router.post('/sync', offlineController.syncData);


router.get('/status', offlineController.getOfflineStatus);


router.get('/stream/:contentId', offlineController.streamContent);

module.exports = router;
