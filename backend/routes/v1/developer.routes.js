const express = require('express');
const router = express.Router();
const developerController = require('../../controllers/developerController');
const { protect } = require('../../middlewares/authMiddleware');

router.use(protect);

router.route('/apps')
  .post(developerController.createApp)
  .get(developerController.getApps);

router.route('/api-keys')
  .post(developerController.generateApiKey)
  .get(developerController.getApiKeys);

router.route('/api-keys/:id')
  .delete(developerController.revokeApiKey);

router.route('/webhooks')
  .post(developerController.createWebhook)
  .get(developerController.getWebhooks);

router.get('/plugins', developerController.getMarketplacePlugins);
router.post('/plugins/install', developerController.installPlugin);

module.exports = router;
