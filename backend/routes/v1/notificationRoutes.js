const express = require('express');
const router = express.Router();
const notificationController = require('../../controllers/notificationController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');

router.use(verifyToken);


router.get('/', asyncWrapper(notificationController.getUserNotifications));
router.put('/:id/read', asyncWrapper(notificationController.markAsRead));
router.put('/read-all', asyncWrapper(notificationController.markAllAsRead));
router.delete('/:id', asyncWrapper(notificationController.deleteNotification));
router.get('/announcements', asyncWrapper(notificationController.getAnnouncements));


router.post(
  '/', 
  roleMiddleware(['Admin', 'Teacher']), 
  asyncWrapper(notificationController.createNotification)
);

router.post(
  '/announcements',
  roleMiddleware(['Admin']),
  asyncWrapper(notificationController.createAnnouncement)
);

module.exports = router;
