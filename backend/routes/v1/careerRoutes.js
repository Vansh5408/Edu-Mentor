const express = require('express');
const router = express.Router();
const careerController = require('../../controllers/careerController');
const { protect } = require('../../middlewares/authMiddleware');

router.use(protect);


router.get('/careers', careerController.getCareers);
router.get('/careers/:id', careerController.getCareerDetails);


router.post('/career-assessment', careerController.submitAssessment);
router.get('/career-recommendations', careerController.getRecommendations);
router.get('/career-roadmap', careerController.getRoadmaps);


router.get('/colleges', careerController.getColleges);
router.get('/scholarships', careerController.getScholarships);


router.get('/resume', careerController.getResume);
router.put('/resume', careerController.updateResume);
router.post('/resume', careerController.updateResume);


router.get('/interview/questions', careerController.getInterviewQuestions);
router.get('/internships', careerController.getInternships);

module.exports = router;
