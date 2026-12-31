const express = require('express');
const router = express.Router();
const questionController = require('../../controllers/questionController');
const { protect, authorize } = require('../../middlewares/authMiddleware');

// Public curriculum metadata for test configurator filters
router.get('/meta', questionController.getCurriculumMeta);
router.get('/curriculum', questionController.getCurriculumMeta);

router.use(protect);

// Static teacher/admin routes BEFORE /:id
router.get('/export', authorize('Admin', 'Teacher'), questionController.exportQuestions);
router.post('/ai-generate', authorize('Admin', 'Teacher'), questionController.generateAIQuestions);
router.post('/import', authorize('Admin', 'Teacher'), questionController.importQuestions);
router.post('/bulk', authorize('Admin', 'Teacher'), questionController.bulkCreateQuestions);

// Question CRUD (Student reads always strip correctAnswer, isCorrect, and explanation)
router.get('/', authorize('Admin', 'Teacher', 'Student'), questionController.searchQuestions);
router.post('/', authorize('Admin', 'Teacher'), questionController.createQuestion);
router.get('/:id', authorize('Admin', 'Teacher', 'Student'), questionController.getQuestionById);
router.put('/:id', authorize('Admin', 'Teacher'), questionController.updateQuestion);
router.delete('/:id', authorize('Admin', 'Teacher'), questionController.deleteQuestion);

module.exports = router;
