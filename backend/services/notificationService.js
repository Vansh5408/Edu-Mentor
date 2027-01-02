const Notification = require('../models/Notification/Notification');
const Announcement = require('../models/Notification/Announcement');
const AnnouncementReadStatus = require('../models/Notification/AnnouncementReadStatus');
const Admin = require('../models/Admin/Admin');
const Teacher = require('../models/Teacher/Teacher');
const Student = require('../models/Student/Student');
const mongoose = require('mongoose');
const { getIo } = require('../socket');
const AppError = require('../utils/AppError');

const ROLE_TO_AUDIENCE = {
  student: 'Students',
  teacher: 'Teachers',
  admin: 'All',
  parent: 'All'
};

const AUDIENCE_ENUM_MAP = {
  all: 'All',
  students: 'Students',
  student: 'Students',
  teachers: 'Teachers',
  teacher: 'Teachers',
  admins: 'All',
  admin: 'All',
  parents: 'All',
  parent: 'All',
  'specific course': 'Specific Course'
};

const hydrateCreators = async (notifications) => {
  const userIds = [...new Set(
    notifications
      .map((n) => n.createdBy && n.createdBy.toString())
      .filter((id) => id && mongoose.Types.ObjectId.isValid(id))
  )];

  if (userIds.length === 0) return notifications;

  const [admins, teachers, students] = await Promise.all([
    Admin.find({ _id: { $in: userIds } }).select('fullName name email role').lean(),
    Teacher.find({ _id: { $in: userIds } }).select('fullName name email role').lean(),
    Student.find({ _id: { $in: userIds } }).select('fullName name email role').lean()
  ]);

  const userMap = new Map();
  for (const user of [...admins, ...teachers, ...students]) {
    userMap.set(user._id.toString(), {
      _id: user._id,
      name: user.name || user.fullName,
      fullName: user.fullName || user.name,
      email: user.email,
      role: user.role
    });
  }

  return notifications.map((n) => ({
    ...n,
    createdBy: n.createdBy ? (userMap.get(n.createdBy.toString()) || n.createdBy) : null
  }));
};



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
  const notifications = await Notification.find({ targetUser: userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('relatedCourse', 'title')
    .lean();

  return await hydrateCreators(notifications);
};

const markAsRead = async (userId, notificationId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, targetUser: userId },
    { isRead: true },
    { returnDocument: 'after' }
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
  const payload = { ...data };
  if (typeof payload.audience === 'string') {
    const mapped = AUDIENCE_ENUM_MAP[payload.audience.trim().toLowerCase()];
    if (mapped) {
      payload.audience = mapped;
    }
  }

  const announcement = await Announcement.create(payload);
  
  
  try {
    const io = getIo();
    if (announcement.audience === 'All') {
      io.emit('new_announcement', announcement);
    } else if (announcement.audience === 'Students') {
      io.to('role_student').emit('new_announcement', announcement);
    } else if (announcement.audience === 'Teachers') {
      io.to('role_teacher').emit('new_announcement', announcement);
    }
  } catch (err) {
    console.error('Socket error on createAnnouncement:', err);
  }

  return announcement;
};

const getActiveAnnouncements = async (userRole) => {
  const normalizedRole = String(userRole || '').trim().toLowerCase();
  if (normalizedRole === 'admin') {
    return await Announcement.find({ status: 'Active' }).sort({ createdAt: -1 });
  }

  const mappedAudience = ROLE_TO_AUDIENCE[normalizedRole];
  const audiences = mappedAudience && mappedAudience !== 'All'
    ? ['All', mappedAudience]
    : ['All'];

  return await Announcement.find({
    status: 'Active',
    audience: { $in: audiences }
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
