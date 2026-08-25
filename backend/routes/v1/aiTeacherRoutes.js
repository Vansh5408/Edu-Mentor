const express = require('express');
const router = express.Router();
const aiTeacherController = require('../../controllers/aiTeacherController');
const authMiddleware = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(authMiddleware);

router.use(roleMiddleware(['Teacher', 'Admin', 'Institute Owner']));


router.post('/rubric', aiTeacherController.createRubric);
router.get('/rubric', aiTeacherController.getRubrics);


router.post('/evaluate', aiTeacherController.evaluateSubmission);
router.get('/evaluations/pending', aiTeacherController.getPendingEvaluations);
router.put('/evaluations/:id/approve', aiTeacherController.approveEvaluation);


router.post('/feedback', aiTeacherController.generateFeedback);

module.exports = router;
