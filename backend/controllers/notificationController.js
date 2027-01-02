const notificationService = require('../services/notificationService');
const responseFormatter = require('../utils/responseFormatter');
const AppError = require('../utils/AppError');

const pickFields = (source, allowedFields) => {
  const result = {};
  if (!source || typeof source !== 'object') return result;
  for (const key of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
};

const NOTIFICATION_FIELDS = [
  'title',
  'message',
  'type',
  'priority',
  'targetUser',
  'relatedCourse',
  'relatedQuiz',
  'relatedAssignment'
];

const ANNOUNCEMENT_FIELDS = [
  'title',
  'description',
  'audience',
  'targetCourse',
  'startDate',
  'endDate',
  'isPinned',
  'status'
];

const getUserNotifications = async (req, res) => {
  const parsed = parseInt(req.query.limit, 10);
  const limit = Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 200) : 50;
  const notifications = await notificationService.getUserNotifications(req.user.id, limit);
  res.status(200).json(responseFormatter.success('Notifications fetched', notifications));
};

const createNotification = async (req, res) => {
  const role = (req.user.role || '').toLowerCase();
  if (!['admin', 'teacher'].includes(role)) {
    throw new AppError('Forbidden: insufficient role to create notifications', 403);
  }
  const payload = pickFields(req.body, NOTIFICATION_FIELDS);
  payload.createdBy = req.user.id;
  const notification = await notificationService.createNotification(payload);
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
  const role = (req.user.role || '').toLowerCase();
  if (role !== 'admin') {
    throw new AppError('Forbidden: admin access required to create announcements', 403);
  }
  const payload = pickFields(req.body, ANNOUNCEMENT_FIELDS);
  payload.createdBy = req.user.id;
  const announcement = await notificationService.createAnnouncement(payload);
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
