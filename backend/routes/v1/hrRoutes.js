const express = require('express');
const router = express.Router();
const hrController = require('../../controllers/hrController');
const authMiddleware = require('../../middlewares/authMiddleware');
const requireIAM = require('../../middlewares/iamMiddleware'); 

router.use(authMiddleware);


router.post('/employees', requireIAM('hr:manage'), hrController.createEmployee);
router.get('/employees', requireIAM('hr:read'), hrController.getEmployees);



router.post('/attendance', hrController.recordAttendance);
router.post('/leave', hrController.createLeaveRequest);
router.get('/leave', hrController.getLeaves);


router.get('/performance', requireIAM('hr:read'), hrController.getPerformanceReviews);
router.post('/performance/analyze/:userId', requireIAM('hr:manage'), hrController.analyzeBurnout);


router.get('/dashboard', requireIAM('hr:read'), hrController.getDashboardData);

module.exports = router;
