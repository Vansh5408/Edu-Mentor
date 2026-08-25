const express = require('express');
const router = express.Router();
const enrollmentController = require('../../controllers/enrollmentController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(verifyToken, roleMiddleware(['Student']));

router.get('/my-courses', asyncWrapper(enrollmentController.getMyCourses));

module.exports = router;
