const express = require('express');
const router = express.Router();
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const courseRoutes = require('./courseRoutes');
const chapterRoutes = require('./chapterRoutes');
const studentRoutes = require('./studentRoutes');
const lessonRoutes = require('./lessonRoutes');
const progressRoutes = require('./progressRoutes');
const quizRoutes = require('./quizRoutes');
const analyticsRoutes = require('./analyticsRoutes');
const teacherRoutes = require('./teacherRoutes');
const assignmentRoutes = require('./assignmentRoutes');
const adminRoutes = require('./adminRoutes');
const notificationRoutes = require('./notificationRoutes');
const studentAssignmentRoutes = require('./studentAssignmentRoutes');
const certificateRoutes = require('./certificateRoutes');
const aiRoutes = require('./aiRoutes');
const liveClassRoutes = require('./liveClassRoutes');
const gamificationRoutes = require('./gamificationRoutes');
const parentRoutes = require('./parentRoutes');
const searchRoutes = require('./searchRoutes');
const communityRoutes = require('./communityRoutes');
const paymentRoutes = require('./paymentRoutes');
const i18nRoutes = require('./i18nRoutes');
const offlineRoutes = require('./offlineRoutes');
const pwaRoutes = require('./pwaRoutes');
const healthRoutes = require('./healthRoutes');
const securityRoutes = require('./securityRoutes');
const tenantRoutes = require('./tenantRoutes');
const questionRoutes = require('./questionRoutes');
const examRoutes = require('./examRoutes');
const proctoringRoutes = require('./proctoringRoutes');
const careerRoutes = require('./careerRoutes');
const contentRoutes = require('./contentRoutes');
const erpRoutes = require('./erpRoutes');
const aiCopilotRoutes = require('./aiCopilotRoutes');
const developerRoutes = require('./developer.routes');
const integrationRoutes = require('./integration.routes');
const disasterRoutes = require('./disaster.routes');
const monitoringRoutes = require('./monitoring.routes');


const cmsRoutes = require('./cmsRoutes');
const blogRoutes = require('./blogRoutes');
const faqRoutes = require('./faqRoutes');
const testimonialRoutes = require('./testimonialRoutes');
const announcementRoutes = require('./announcementRoutes');
const newsletterRoutes = require('./newsletterRoutes');
const seoRoutes = require('./seoRoutes');
const mediaRoutes = require('./mediaRoutes');


const libraryRoutes = require('./libraryRoutes');
const opsRoutes = require('./opsRoutes');
const mobileRoutes = require('./mobileRoutes');
const communicationRoutes = require('./communicationRoutes');
const personalizationRoutes = require('./personalizationRoutes');
const aiTeacherRoutes = require('./aiTeacherRoutes');
const supportRoutes = require('./supportRoutes');
const iamRoutes = require('./iamRoutes');
const financeRoutes = require('./financeRoutes');
const hrRoutes = require('./hrRoutes');
const workflowRoutes = require('../workflowRoutes');
const privacyRoutes = require('./privacyRoutes');
const aiopsRoutes = require('./aiopsRoutes');

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/courses', courseRoutes);
router.use('/chapters', chapterRoutes);
router.use('/questions', questionRoutes);
router.use('/exams', examRoutes);
router.use('/proctoring', proctoringRoutes);
router.use('/content', contentRoutes);
router.use('/career', careerRoutes);
router.use('/erp', erpRoutes);
router.use('/ai/copilot', aiCopilotRoutes);
router.use('/privacy', privacyRoutes);
router.use('/aiops', aiopsRoutes);


router.use('/developer', developerRoutes);
router.use('/integrations', integrationRoutes);
router.use('/disaster', disasterRoutes);
router.use('/monitoring', monitoringRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/ops', opsRoutes);
router.use('/mobile', mobileRoutes);
router.use('/communication', communicationRoutes);
router.use('/library', libraryRoutes);
router.use('/personalization', personalizationRoutes);
router.use('/ai-teacher', aiTeacherRoutes);
router.use('/support', supportRoutes);
router.use('/iam', iamRoutes);
router.use('/finance', financeRoutes);
router.use('/hr', hrRoutes);
router.use('/workflows', workflowRoutes);


router.use('/students', studentRoutes);
router.use('/lessons', lessonRoutes);
router.use('/progress', progressRoutes);
router.use('/quizzes', quizRoutes);
router.use('/teacher', teacherRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/admin', adminRoutes);
router.use('/notifications', notificationRoutes);
router.use('/student/assignments', studentAssignmentRoutes);
router.use('/certificates', certificateRoutes);
router.use('/ai', aiRoutes);
router.use('/live-classes', liveClassRoutes);
router.use('/gamification', gamificationRoutes);
router.use('/parents', parentRoutes);
router.use('/search', searchRoutes);
router.use('/community', communityRoutes);
router.use('/billing', paymentRoutes);
router.use('/i18n', i18nRoutes);
router.use('/offline', offlineRoutes);
router.use('/pwa', pwaRoutes);
router.use('/', healthRoutes); 
router.use('/security', securityRoutes);


router.use('/cms', cmsRoutes);
router.use('/blog', blogRoutes);
router.use('/faqs', faqRoutes);
router.use('/testimonials', testimonialRoutes);
router.use('/announcements', announcementRoutes);
router.use('/newsletter', newsletterRoutes);
router.use('/seo', seoRoutes);
router.use('/media', mediaRoutes);


router.use('/tenants', tenantRoutes); 
router.use('/tenant', tenantRoutes); 

module.exports = router;
