const Notification = require('../models/Notification/Notification');
const Announcement = require('../models/Notification/Announcement');
const AnnouncementReadStatus = require('../models/Notification/AnnouncementReadStatus');
const { getIo } = require('../socket');
const AppError = require('../utils/AppError');



const createNotification = async (data) => {
  const notification = await Notification.create(data);
  
  
  try {
    const io = getIo();
    io.to(`user_${notification.targetUser}`).emit('new_notification', notification);
  } catch (err) {
    console.error('Socket error on createNotification:', err);
  }

  return notification;
};

const getUserNotifications = async (userId, limit = 50) => {
  return await Notification.find({ targetUser: userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('relatedCourse', 'title')
    .populate('createdBy', 'name');
};

const markAsRead = async (userId, notificationId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, targetUser: userId },
    { isRead: true },
    { new: true }
  );
  if (!notification) throw new AppError('Notification not found', 404);
  return notification;
};

const markAllAsRead = async (userId) => {
  return await Notification.updateMany(
    { targetUser: userId, isRead: false },
    { isRead: true }
  );
};

const deleteNotification = async (userId, notificationId) => {
  const result = await Notification.findOneAndDelete({ _id: notificationId, targetUser: userId });
  if (!result) throw new AppError('Notification not found', 404);
  return result;
};



const createAnnouncement = async (data) => {
  const announcement = await Announcement.create(data);
  
  
  try {
    const io = getIo();
    if (announcement.audience === 'All') {
      io.emit('new_announcement', announcement);
    } else {
      
      
      const role = announcement.audience.slice(0, -1); 
      io.to(`role_${role}`).emit('new_announcement', announcement);
    }
  } catch (err) {
    console.error('Socket error on createAnnouncement:', err);
  }

  return announcement;
};

const getActiveAnnouncements = async (userRole) => {
  const pluralRole = userRole + 's';
  return await Announcement.find({
    status: 'Active',
    audience: { $in: ['All', pluralRole] }
  }).sort({ createdAt: -1 });
};

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  createAnnouncement,
  getActiveAnnouncements
};
