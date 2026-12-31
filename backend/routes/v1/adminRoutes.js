const express = require('express');
const router = express.Router();
const adminController = require('../../controllers/adminController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(verifyToken, roleMiddleware(['Admin']));

router.get('/dashboard', asyncWrapper(adminController.getDashboardStats));

router.get('/users', asyncWrapper(adminController.getUsers));
router.put('/users/:id/role', asyncWrapper(adminController.updateUserRole));
router.put('/users/:id/status', asyncWrapper(adminController.updateUserStatus));
router.put('/users/:id/suspend', asyncWrapper(adminController.suspendUser));
router.put('/users/:id/activate', asyncWrapper(adminController.activateUser));

router.get('/courses/pending', asyncWrapper(adminController.getPendingCourses));
router.put('/courses/:id/approve', asyncWrapper(adminController.approveCourse));

router.get('/audit-logs', asyncWrapper(adminController.getAuditLogs));

module.exports = router;
