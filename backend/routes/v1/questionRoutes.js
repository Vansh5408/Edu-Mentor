const express = require('express');
const router = express.Router();
const questionController = require('../../controllers/questionController');
const { protect, authorize } = require('../../middlewares/authMiddleware');

router.use(protect);


router.post('/', authorize('Admin', 'Teacher'), questionController.createQuestion);
router.get('/', authorize('Admin', 'Teacher', 'Student'), questionController.searchQuestions);


router.post('/ai-generate', authorize('Admin', 'Teacher'), questionController.generateAIQuestions);


router.post('/import', authorize('Admin', 'Teacher'), questionController.importQuestions);
router.get('/export', authorize('Admin', 'Teacher'), questionController.exportQuestions);

module.exports = router;
