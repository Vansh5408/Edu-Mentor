const express = require('express');
const router = express.Router();
const quizController = require('../../controllers/quizController');
const quizAttemptController = require('../../controllers/quizAttemptController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(verifyToken);


router.get('/course/:courseId', asyncWrapper(quizController.getQuizzesForCourse));
router.get('/:id', asyncWrapper(quizController.getQuizById));
router.get('/:quizId/questions', asyncWrapper(quizController.getQuizQuestions));


router.post('/:quizId/start', roleMiddleware(['Student']), asyncWrapper(quizAttemptController.startQuiz));
router.put('/:quizId/save', roleMiddleware(['Student']), asyncWrapper(quizAttemptController.autoSave));
router.post('/:quizId/submit', roleMiddleware(['Student']), asyncWrapper(quizAttemptController.submitQuiz));
router.get('/:quizId/result', roleMiddleware(['Student']), asyncWrapper(quizAttemptController.getQuizResult));


router.post('/', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(quizController.createQuiz));
router.put('/:id', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(quizController.updateQuiz));
router.delete('/:id', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(quizController.deleteQuiz));

router.post('/:quizId/questions', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(quizController.addQuestion));
router.put('/questions/:id', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(quizController.updateQuestion));
router.delete('/questions/:id', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(quizController.deleteQuestion));

module.exports = router;
