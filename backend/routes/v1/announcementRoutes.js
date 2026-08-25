const express = require('express');
const router = express.Router();
const announcementController = require('../../controllers/announcementController');
const { protect, authorize } = require('../../middlewares/authMiddleware');


router.get('/', announcementController.getAnnouncements);


router.use(protect);
router.use(authorize('Admin'));
router.post('/', announcementController.createAnnouncement);
router.put('/:id', announcementController.updateAnnouncement);
router.delete('/:id', announcementController.deleteAnnouncement);

module.exports = router;
