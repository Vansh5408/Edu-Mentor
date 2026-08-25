const express = require('express');
const router = express.Router();
const erpController = require('../../controllers/erpController');
const { protect } = require('../../middlewares/authMiddleware');

router.use(protect);

router.get('/students/profile/:id', erpController.getStudentProfile);

router.post('/attendance', erpController.markAttendance);
router.get('/attendance/report', erpController.getAttendanceReport);

router.get('/timetable', erpController.getTimetable);
router.get('/calendar', erpController.getCalendar);

router.post('/leave', erpController.submitLeaveRequest);

router.get('/fees', erpController.getFees);

router.post('/meetings', erpController.scheduleMeeting);

router.get('/announcements', erpController.getAnnouncements);

module.exports = router;
