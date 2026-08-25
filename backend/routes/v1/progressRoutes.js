const express = require('express');
const router = express.Router();
const progressController = require('../../controllers/progressController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(verifyToken, roleMiddleware(['Student']));

router.post('/lesson/:lessonId', asyncWrapper(progressController.markComplete));
router.get('/course/:courseId', asyncWrapper(progressController.getCourseProgress));
router.post('/history/lesson/:lessonId', asyncWrapper(progressController.updateWatchHistory));

module.exports = router;
