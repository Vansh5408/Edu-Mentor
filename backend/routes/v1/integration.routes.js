const express = require('express');
const router = express.Router();
const integrationController = require('../../controllers/integration.controller');
const { protect } = require('../../middlewares/authMiddleware'); 


router.use(protect);

router.route('/')
  .get(integrationController.getTenantIntegrations);

router.route('/marketplace')
  .get(integrationController.getMarketplaceIntegrations);

router.route('/install')
  .post(integrationController.installIntegration);

router.route('/analytics')
  .get(integrationController.getIntegrationAnalytics);

module.exports = router;
