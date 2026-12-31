const express = require('express');
const router = express.Router();
const examController = require('../../controllers/examController');
const { protect, authorize } = require('../../middlewares/authMiddleware');

router.use(protect);

router.get('/attempts/me', authorize('Student', 'Teacher', 'Admin'), examController.getMyExamAttempts);
router.post('/', authorize('Admin', 'Teacher'), examController.createExam);
router.get('/', examController.getExams);
router.get('/:id/result', authorize('Student', 'Teacher', 'Admin'), examController.getExamResult);
router.get('/:id', examController.getExamDetails);
router.post('/:id/start', authorize('Student'), examController.startExam);
router.post('/:id/submit', authorize('Student'), examController.submitExam);

module.exports = router;
