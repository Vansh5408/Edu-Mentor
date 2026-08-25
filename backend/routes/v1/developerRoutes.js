const express = require('express');
const router = express.Router();
const developerController = require('../../controllers/developerController');
const { protect } = require('../../middlewares/authMiddleware');

router.use(protect);


router.post('/apps', developerController.createApp);
router.get('/apps', developerController.getApps);


router.post('/api-keys', developerController.generateApiKey);
router.get('/api-keys', developerController.getApiKeys);
router.delete('/api-keys/:id', developerController.revokeApiKey);


router.post('/webhooks', developerController.createWebhook);
router.get('/webhooks', developerController.getWebhooks);


router.get('/plugins', developerController.getMarketplacePlugins);
router.post('/plugins/install', developerController.installPlugin);

module.exports = router;
