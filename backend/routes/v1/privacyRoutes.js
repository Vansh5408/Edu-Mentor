const express = require('express');
const router = express.Router();
const privacyController = require('../../controllers/privacyController');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(verifyToken);

router.get('/profile', privacyController.getProfile);
router.post('/consent', privacyController.createConsent);
router.get('/requests', privacyController.getRequests);
router.post('/request', privacyController.createRequest);

router.get('/audit', roleMiddleware(['Admin', 'SuperAdmin']), privacyController.getAuditLogs);
router.post('/policy', roleMiddleware(['Admin', 'SuperAdmin']), privacyController.createPolicy);
router.get('/compliance', roleMiddleware(['Admin', 'SuperAdmin']), privacyController.getComplianceDashboard);

module.exports = router;
