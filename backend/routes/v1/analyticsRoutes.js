const express = require('express');
const router = express.Router();
const legacyAnalyticsController = require('../../controllers/Analytics/analyticsController');
const analyticsController = require('../../controllers/analyticsController');
const authMiddleware = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');


router.use(authMiddleware);


router.post('/events', legacyAnalyticsController.trackEvent);


router.get('/student/:id', roleMiddleware(['Student', 'Parent', 'Admin']), legacyAnalyticsController.getStudentAnalytics);
router.get('/teacher/:id', roleMiddleware(['Teacher', 'Admin']), legacyAnalyticsController.getTeacherAnalytics);


router.get('/platform', roleMiddleware(['Admin']), legacyAnalyticsController.getPlatformAnalytics);
router.get('/revenue', roleMiddleware(['Admin']), legacyAnalyticsController.getPlatformAnalytics); 


router.post('/reports', roleMiddleware(['Teacher', 'Admin']), legacyAnalyticsController.generateReport);
router.get('/reports', roleMiddleware(['Teacher', 'Admin']), legacyAnalyticsController.getReports);


router.get('/events', analyticsController.getEventStream);
router.get('/metrics', analyticsController.getBusinessMetrics);
router.get('/available-reports', analyticsController.getAvailableReports);
router.post('/run-report', analyticsController.runReport);
router.get('/dashboard-layout', analyticsController.getDashboardLayout);
router.put('/dashboard-layout', analyticsController.updateDashboardLayout);

module.exports = router;
