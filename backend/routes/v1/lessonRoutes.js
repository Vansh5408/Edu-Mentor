const express = require('express');
const router = express.Router();
const lessonController = require('../../controllers/lessonController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');
const mediaUploadMiddleware = require('../../middlewares/mediaUploadMiddleware');

router.use(verifyToken);

router.get('/:id', asyncWrapper(lessonController.getLessonDetails));

router.get('/course/:courseId', asyncWrapper(lessonController.getCourseLessons));


router.use(roleMiddleware(['Teacher', 'Admin']));

router.post('/', asyncWrapper(lessonController.createLesson));
router.put('/:id', asyncWrapper(lessonController.updateLesson));
router.delete('/:id', asyncWrapper(lessonController.deleteLesson));

router.post('/:id/video', mediaUploadMiddleware.single('video'), asyncWrapper(lessonController.uploadVideo));
router.post('/:id/notes', mediaUploadMiddleware.single('notes'), asyncWrapper(lessonController.uploadNotes));

module.exports = router;
