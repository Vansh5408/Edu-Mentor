const express = require('express');
const router = express.Router();
const contentController = require('../../controllers/contentController');
const { protect, restrictTo } = require('../../middlewares/authMiddleware');

router.use(protect);

router.use(restrictTo('Teacher', 'Admin', 'SuperAdmin'));


router.post('/projects', contentController.createProject);
router.get('/projects', contentController.getProjects);


router.post('/lessons', contentController.createLessonDraft);
router.get('/lessons', contentController.getLessonDrafts);
router.put('/lessons/:id', contentController.updateLessonDraft);


router.post('/publish', contentController.publishLesson);
router.get('/versions/:lessonId', contentController.getVersions);


router.post('/review', contentController.submitForReview);


router.get('/media', contentController.getMediaLibrary);
router.post('/templates', contentController.createTemplate);

module.exports = router;
