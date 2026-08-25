const notificationService = require('../services/notificationService');
const responseFormatter = require('../utils/responseFormatter');

const getUserNotifications = async (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const notifications = await notificationService.getUserNotifications(req.user.id, limit);
  res.status(200).json(responseFormatter.success('Notifications fetched', notifications));
};

const createNotification = async (req, res) => {
  const notification = await notificationService.createNotification({
    ...req.body,
    createdBy: req.user.id
  });
  res.status(201).json(responseFormatter.success('Notification created', notification));
};

const markAsRead = async (req, res) => {
  const notification = await notificationService.markAsRead(req.user.id, req.params.id);
  res.status(200).json(responseFormatter.success('Marked as read', notification));
};

const markAllAsRead = async (req, res) => {
  await notificationService.markAllAsRead(req.user.id);
  res.status(200).json(responseFormatter.success('All marked as read', null));
};

const deleteNotification = async (req, res) => {
  await notificationService.deleteNotification(req.user.id, req.params.id);
  res.status(200).json(responseFormatter.success('Notification deleted', null));
};


const getAnnouncements = async (req, res) => {
  const announcements = await notificationService.getActiveAnnouncements(req.user.role);
  res.status(200).json(responseFormatter.success('Announcements fetched', announcements));
};

const createAnnouncement = async (req, res) => {
  const announcement = await notificationService.createAnnouncement({
    ...req.body,
    createdBy: req.user.id
  });
  res.status(201).json(responseFormatter.success('Announcement created', announcement));
};

module.exports = {
  getUserNotifications,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getAnnouncements,
  createAnnouncement
};
