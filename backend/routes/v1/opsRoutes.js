const express = require('express');
const router = express.Router();
const opsController = require('../../controllers/opsController');
const authMiddleware = require('../../middlewares/authMiddleware');
const roleGuard = require('../../middlewares/roleMiddleware');


router.use(authMiddleware);
router.use(roleGuard(['Super Admin', 'Admin']));


router.get('/health', opsController.getSystemHealth);
router.get('/status', opsController.getServiceStatus);


router.get('/metrics', opsController.getApplicationMetrics);
router.get('/logs', opsController.getErrorLogs);


router.get('/incidents', opsController.getIncidents);
router.post('/incidents', opsController.createIncident);


router.get('/alerts', opsController.getAlertRules);


router.post('/backups', opsController.runBackup);

module.exports = router;
