const express = require('express');
const router = express.Router();
const liveClassController = require('../../controllers/liveClassController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(verifyToken);


router.get('/', asyncWrapper(liveClassController.getLiveClasses));
router.get('/:id', asyncWrapper(liveClassController.getLiveClassDetails));


router.post('/', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(liveClassController.createLiveClass));
router.post('/:id/start', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(liveClassController.startLiveClass));
router.post('/:id/end', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(liveClassController.endLiveClass));
router.get('/:id/attendance', roleMiddleware(['Teacher', 'Admin']), asyncWrapper(liveClassController.getAttendanceReport));


router.post('/:id/join', roleMiddleware(['Student']), asyncWrapper(liveClassController.joinSession));
router.post('/:id/leave', roleMiddleware(['Student']), asyncWrapper(liveClassController.leaveSession));

module.exports = router;
