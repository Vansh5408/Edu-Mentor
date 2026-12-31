const express = require('express');
const router = express.Router();
const assignmentController = require('../../controllers/assignmentController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(verifyToken, roleMiddleware(['Teacher', 'Admin']));

router.post('/', asyncWrapper(assignmentController.createAssignment));
router.get('/', asyncWrapper(assignmentController.getTeacherAssignments));
router.put('/submissions/:id/grade', asyncWrapper(assignmentController.gradeSubmission));
router.get('/:id/submissions', asyncWrapper(assignmentController.getSubmissionsForAssignment));
router.put('/:id', asyncWrapper(assignmentController.updateAssignment));
router.delete('/:id', asyncWrapper(assignmentController.deleteAssignment));

module.exports = router;
