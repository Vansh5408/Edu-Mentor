const express = require('express');
const router = express.Router();
const monitoringController = require('../../controllers/monitoring.controller');
const authMiddleware = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');


router.use(authMiddleware);
router.use(roleMiddleware('admin', 'super-admin'));

router.route('/dashboard')
  .get(monitoringController.getDashboard);

router.route('/services')
  .get(monitoringController.getServices);

router.route('/errors')
  .get(monitoringController.getErrors);

router.route('/performance')
  .get(monitoringController.getPerformance);

router.route('/alerts')
  .get(monitoringController.getAlerts)
  .post(monitoringController.createAlertRule);

router.route('/incidents')
  .get(monitoringController.getIncidents);

router.route('/business')
  .get(monitoringController.getBusinessIntelligence);

router.route('/ai')
  .get(monitoringController.getAIPerformance);

router.route('/slas')
  .get(monitoringController.getSLAMetrics);

module.exports = router;
