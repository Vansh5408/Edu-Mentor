const express = require('express');
const router = express.Router();
const legacyAnalyticsController = require('../../controllers/Analytics/analyticsController');
const analyticsController = require('../../controllers/analyticsController');
const authMiddleware = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(authMiddleware);

// Student/user self-service analytics endpoints (matches frontend analyticsApi.js)
router.get('/dashboard', roleMiddleware(['Student', 'Teacher', 'Admin']), analyticsController.getDashboardSummary);
router.get('/subjects', roleMiddleware(['Student', 'Teacher', 'Admin']), analyticsController.getSubjectAnalytics);
router.get('/study-time', roleMiddleware(['Student', 'Teacher', 'Admin']), analyticsController.getStudyTimeAnalytics);
router.get('/quiz-history', roleMiddleware(['Student', 'Teacher', 'Admin']), analyticsController.getQuizHistory);
router.get('/recommendations', roleMiddleware(['Student', 'Teacher', 'Admin']), analyticsController.getRecommendations);

router.post('/events', legacyAnalyticsController.trackEvent);

router.get('/student/:id', roleMiddleware(['Student', 'Parent', 'Admin']), legacyAnalyticsController.getStudentAnalytics);
router.get('/teacher/:id', roleMiddleware(['Teacher', 'Admin']), legacyAnalyticsController.getTeacherAnalytics);

router.get('/platform', roleMiddleware(['Admin']), legacyAnalyticsController.getPlatformAnalytics);
router.get('/revenue', roleMiddleware(['Admin']), legacyAnalyticsController.getPlatformAnalytics);

router.post('/reports', roleMiddleware(['Teacher', 'Admin']), legacyAnalyticsController.generateReport);
router.get('/reports', roleMiddleware(['Teacher', 'Admin']), legacyAnalyticsController.getReports);

// Restricted platform analytics / BI routes
router.get('/events', roleMiddleware(['Admin']), analyticsController.getEventStream);
router.get('/metrics', roleMiddleware(['Admin']), analyticsController.getBusinessMetrics);
router.get('/available-reports', roleMiddleware(['Teacher', 'Admin']), analyticsController.getAvailableReports);
router.post('/run-report', roleMiddleware(['Teacher', 'Admin']), analyticsController.runReport);
router.get('/dashboard-layout', analyticsController.getDashboardLayout);
router.put('/dashboard-layout', roleMiddleware(['Admin']), analyticsController.updateDashboardLayout);

module.exports = router;
