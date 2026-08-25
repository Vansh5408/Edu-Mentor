const express = require('express');
const router = express.Router();
const developerController = require('../../controllers/developer.controller');
const { protect } = require('../../middlewares/authMiddleware');

router.use(protect);


router.route('/apps')
  .post(developerController.createDeveloperApp)
  .get(developerController.getDeveloperApps);


router.route('/api-keys')
  .post(developerController.generateAPIKey);


router.route('/webhooks')
  .post(developerController.createWebhook)
  .get(developerController.getWebhooks);

module.exports = router;
