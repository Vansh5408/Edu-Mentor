const express = require('express');
const router = express.Router();
const proctoringController = require('../../controllers/proctoringController');
const { protect, authorize } = require('../../middlewares/authMiddleware');

router.use(protect);


router.post('/session/start', authorize('Student'), proctoringController.startSession);
router.post('/events', authorize('Student'), proctoringController.recordEvent);


router.get('/session/:id', authorize('Teacher', 'Admin'), proctoringController.getSessionDetails);
router.get('/reports', authorize('Teacher', 'Admin'), proctoringController.getAuditReports);
router.get('/config', authorize('Teacher', 'Admin'), proctoringController.getConfiguration);
router.put('/config', authorize('Teacher', 'Admin'), proctoringController.updateConfiguration);

module.exports = router;
