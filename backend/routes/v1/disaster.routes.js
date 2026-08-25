const express = require('express');
const router = express.Router();
const disasterController = require('../../controllers/disaster.controller');
const authMiddleware = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');


router.use(authMiddleware);
router.use(roleMiddleware('admin', 'super-admin'));

router.route('/backup')
  .post(disasterController.createBackup);

router.route('/backups')
  .get(disasterController.getBackups);

router.route('/snapshots')
  .get(disasterController.getSnapshots);

router.route('/policies')
  .get(disasterController.getPolicies)
  .post(disasterController.createPolicy);

router.route('/restore')
  .post(disasterController.restoreData);

router.route('/recovery-plan')
  .get(disasterController.getRecoveryPlans);

router.route('/test')
  .post(disasterController.runRecoveryTest);

router.route('/health')
  .get(disasterController.getSystemHealth);

router.route('/audit')
  .get(disasterController.getRecoveryAuditLogs);

module.exports = router;
