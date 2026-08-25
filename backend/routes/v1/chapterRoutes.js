const express = require('express');
const router = express.Router();
const courseController = require('../../controllers/courseController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.get('/:chapterId/topics', verifyToken, asyncWrapper(courseController.getTopicsForChapter));

router.post('/:chapterId/topics', verifyToken, roleMiddleware(['Teacher', 'Admin']), asyncWrapper(courseController.createTopic));
router.put('/:chapterId/topics/:topicId', verifyToken, roleMiddleware(['Teacher', 'Admin']), asyncWrapper(courseController.updateTopic));
router.delete('/:chapterId/topics/:topicId', verifyToken, roleMiddleware(['Teacher', 'Admin']), asyncWrapper(courseController.deleteTopic));

module.exports = router;
