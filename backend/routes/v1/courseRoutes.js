const express = require('express');
const router = express.Router();
const courseController = require('../../controllers/courseController');
const enrollmentController = require('../../controllers/enrollmentController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');
const uploadMiddleware = require('../../middlewares/uploadMiddleware');
// Optional auth delegating secret/verification to authMiddleware so public catalog stays accessible
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  return verifyToken(req, res, (err) => {
    if (err) {
      req.user = undefined;
    }
    return next();
  });
};

// Public curriculum metadata (must precede /:id)
router.get('/curriculum', asyncWrapper(courseController.getCurriculumCatalog));
router.get('/classes', asyncWrapper(courseController.getClasses));
router.get('/subjects', asyncWrapper(courseController.getSubjects));

// Teacher/Admin own courses list (must precede /:id)
router.get('/teacher/mine', verifyToken, roleMiddleware(['Teacher', 'Admin']), asyncWrapper(courseController.getTeacherCourses));

// Public catalog browsing
router.get('/', optionalAuth, asyncWrapper(courseController.getAllCourses));
router.get('/:id', optionalAuth, asyncWrapper(courseController.getCourseDetails));
router.get('/:courseId/chapters', optionalAuth, asyncWrapper(courseController.getChaptersForCourse));

// Student enrollment
router.post('/:courseId/enroll', verifyToken, roleMiddleware(['Student']), asyncWrapper(enrollmentController.enrollCourse));

// Teacher / Admin mutations
router.use(verifyToken, roleMiddleware(['Teacher', 'Admin']));

router.post('/', uploadMiddleware.single('thumbnail'), asyncWrapper(courseController.createCourse));
router.put('/:id', uploadMiddleware.single('thumbnail'), asyncWrapper(courseController.updateCourse));
router.delete('/:id', asyncWrapper(courseController.deleteCourse));

router.post('/:courseId/chapters', asyncWrapper(courseController.createChapter));
router.put('/:courseId/chapters/:chapterId', asyncWrapper(courseController.updateChapter));
router.delete('/:courseId/chapters/:chapterId', asyncWrapper(courseController.deleteChapter));

module.exports = router;
