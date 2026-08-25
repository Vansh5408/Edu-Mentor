const express = require('express');
const router = express.Router();
const privacyController = require('../../controllers/privacyController');



router.get('/profile', privacyController.getProfile);
router.post('/consent', privacyController.createConsent);
router.get('/requests', privacyController.getRequests);
router.post('/request', privacyController.createRequest);
router.get('/audit', privacyController.getAuditLogs);
router.post('/policy', privacyController.createPolicy);
router.get('/compliance', privacyController.getComplianceDashboard);

module.exports = router;
