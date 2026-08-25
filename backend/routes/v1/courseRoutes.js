const express = require('express');
const router = express.Router();
const courseController = require('../../controllers/courseController');
const enrollmentController = require('../../controllers/enrollmentController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');
const uploadMiddleware = require('../../middlewares/uploadMiddleware');


router.get('/', verifyToken, asyncWrapper(courseController.getAllCourses));
router.get('/:id', verifyToken, asyncWrapper(courseController.getCourseDetails));
router.get('/:courseId/chapters', verifyToken, asyncWrapper(courseController.getChaptersForCourse));
router.post('/:courseId/enroll', verifyToken, roleMiddleware(['Student']), asyncWrapper(enrollmentController.enrollCourse));


router.use(verifyToken, roleMiddleware(['Teacher', 'Admin']));


router.post('/', uploadMiddleware.single('thumbnail'), asyncWrapper(courseController.createCourse));
router.put('/:id', uploadMiddleware.single('thumbnail'), asyncWrapper(courseController.updateCourse));
router.delete('/:id', asyncWrapper(courseController.deleteCourse));


router.post('/:courseId/chapters', asyncWrapper(courseController.createChapter));
router.put('/:courseId/chapters/:chapterId', asyncWrapper(courseController.updateChapter));
router.delete('/:courseId/chapters/:chapterId', asyncWrapper(courseController.deleteChapter));

module.exports = router;
