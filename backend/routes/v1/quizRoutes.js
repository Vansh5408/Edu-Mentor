const express = require('express');
const router = express.Router();
const quizController = require('../../controllers/quizController');
const quizAttemptController = require('../../controllers/quizAttemptController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(verifyToken);

// Static dynamic test engine routes BEFORE /:id
router.post('/dynamic/generate', roleMiddleware(['Student', 'Teacher', 'Admin']), asyncWrapper(quizAttemptController.generateDynamicTest));
router.post('/generate', roleMiddleware(['Student', 'Teacher', 'Admin']), asyncWrapper(quizAttemptController.generateDynamicTest));
router.post('/dynamic/start', roleMiddleware(['Student', 'Teacher', 'Admin']), asyncWrapper(quizAttemptController.startDynamicTest));

// Static attempt routes BEFORE /:id
router.get('/attempts/history', roleMiddleware(['Student', 'Teacher', 'Admin']), asyncWrapper(quizAttemptController.getAttemptHistory));
router.get('/attempts/me', roleMiddleware(['Student', 'Teacher', 'Admin']), asyncWrapper(quizAttemptController.getAttemptHistory));
router.get('/attempts/:attemptId', roleMiddleware(['Student', 'Teacher', 'Admin']), asyncWrapper(quizAttemptController.getAttemptById));
router.get('/attempts/:attemptId/result', roleMiddleware(['Student', 'Teacher', 'Admin']), asyncWrapper(quizAttemptController.getAttemptResult));
router.put('/attempts/:attemptId/save', roleMiddleware(['Student', 'Teacher', 'Admin']), asyncWrapper(quizAttemptController.autoSaveByAttempt));
router.post('/attempts/:attemptId/submit', roleMiddleware(['Student', 'Teacher', 'Admin']), asyncWrapper(quizAttemptController.submitByAttempt));

// Course-scoped quiz listing & question bank item updates BEFORE /:id
router.get('/course/:courseId', asyncWrapper(quizController.getQuizzesForCourse));
router.put('/questions/:id', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(quizController.updateQuestion));
router.delete('/questions/:id', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(quizController.deleteQuestion));

// Quiz collection endpoints
router.get('/', asyncWrapper(quizController.getAllQuizzes));
router.post('/', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(quizController.createQuiz));

// Quiz-scoped nested endpoints
router.get('/:quizId/questions', asyncWrapper(quizController.getQuizQuestions));
router.post('/:quizId/questions', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(quizController.addQuestion));
router.get('/:quizId/analytics', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(quizController.getQuizAnalytics));

router.post('/:quizId/start', roleMiddleware(['Student', 'Teacher', 'Admin']), asyncWrapper(quizAttemptController.startQuiz));
router.put('/:quizId/save', roleMiddleware(['Student', 'Teacher', 'Admin']), asyncWrapper(quizAttemptController.autoSave));
router.post('/:quizId/submit', roleMiddleware(['Student', 'Teacher', 'Admin']), asyncWrapper(quizAttemptController.submitQuiz));
router.get('/:quizId/result', roleMiddleware(['Student', 'Teacher', 'Admin']), asyncWrapper(quizAttemptController.getQuizResult));

// Single quiz resource endpoints
router.get('/:id', asyncWrapper(quizController.getQuizById));
router.put('/:id', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(quizController.updateQuiz));
router.delete('/:id', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(quizController.deleteQuiz));

module.exports = router;
