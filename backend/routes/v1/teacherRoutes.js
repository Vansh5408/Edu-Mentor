const express = require('express');
const router = express.Router();
const teacherController = require('../../controllers/teacherController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(verifyToken, roleMiddleware(['Teacher', 'Admin']));

router.get('/dashboard', asyncWrapper(teacherController.getDashboardStats));
router.get('/students', asyncWrapper(teacherController.getStudents));

module.exports = router;
