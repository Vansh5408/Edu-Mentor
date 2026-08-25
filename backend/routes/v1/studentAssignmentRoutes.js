const express = require('express');
const router = express.Router();
const assignmentController = require('../../controllers/assignmentController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');
const documentUploadMiddleware = require('../../middlewares/documentUploadMiddleware');

router.use(verifyToken, roleMiddleware(['Student']));

router.get('/', asyncWrapper(assignmentController.getStudentAssignments));
router.get('/submissions', asyncWrapper(assignmentController.getStudentSubmissions));
router.post(
  '/:id/submit', 
  documentUploadMiddleware.array('files', 5), 
  asyncWrapper(assignmentController.submitAssignment)
);

module.exports = router;
