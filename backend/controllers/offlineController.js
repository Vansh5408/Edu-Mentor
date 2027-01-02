const mongoose = require('mongoose');
const DownloadableContent = require('../models/Offline/DownloadableContent');
const DeviceSession = require('../models/Offline/DeviceSession');
const Enrollment = require('../models/Enrollment/Enrollment');
const syncEngine = require('../services/Offline/syncEngine');
const storageService = require('../services/Offline/storageService');
const logger = require('../utils/logger');

const getUserId = (req) => req.user?._id || req.user?.id;
const isPrivileged = (req) => ['admin', 'teacher'].includes(String(req.user?.role || '').toLowerCase());

const getEnrolledCourseIds = async (userId) => {
  const enrollments = await Enrollment.find({
    student: userId,
    status: { $in: ['Active', 'Completed'] }
  }).select('course').lean();
  return enrollments.map(e => String(e.course));
};

exports.getAvailableContent = async (req, res) => {
  try {
    const { courseId } = req.query;
    const filter = {};

    if (courseId !== undefined) {
      if (typeof courseId !== 'string' || !mongoose.Types.ObjectId.isValid(courseId)) {
        return res.status(400).json({ success: false, message: 'Invalid courseId' });
      }
      filter.course = courseId;
    }

    if (!isPrivileged(req)) {
      const enrolledIds = await getEnrolledCourseIds(getUserId(req));
      if (courseId) {
        if (!enrolledIds.includes(String(courseId))) {
          filter.accessPermission = 'Public';
        }
      } else {
        filter.$or = [
          { accessPermission: 'Public' },
          { course: { $in: enrolledIds } }
        ];
      }
    }

    const content = await DownloadableContent.find(filter)
      .populate('chapter', 'title')
      .populate('lesson', 'title type');

    res.status(200).json({
      success: true,
      data: content
    });
  } catch (error) {
    logger.error('getAvailableContent error: %s', error.message);
    res.status(500).json({ success: false, message: 'Failed to load downloadable content' });
  }
};

exports.createDownloadRequest = async (req, res) => {
  try {
    const { contentIds, deviceId, deviceName } = req.body;

    if (typeof deviceId !== 'string' || !deviceId.trim()) {
      return res.status(400).json({ success: false, message: 'deviceId is required' });
    }
    if (!Array.isArray(contentIds) || contentIds.length === 0) {
      return res.status(400).json({ success: false, message: 'contentIds must be a non-empty array' });
    }
    if (contentIds.some(id => typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({ success: false, message: 'One or more contentIds are invalid' });
    }

    const userId = getUserId(req);
    const contentItems = await DownloadableContent.find({ _id: { $in: contentIds } });
    if (contentItems.length === 0) {
      return res.status(404).json({ success: false, message: 'No matching downloadable content found' });
    }

    if (!isPrivileged(req)) {
      const enrolledSet = new Set(await getEnrolledCourseIds(userId));
      const unauthorizedItem = contentItems.find(
        item => item.accessPermission !== 'Public' && !enrolledSet.has(String(item.course))
      );
      if (unauthorizedItem) {
        return res.status(403).json({
          success: false,
          message: 'Not enrolled in the course for one or more requested downloads'
        });
      }
    }

    const now = new Date();
    const validItems = contentItems.filter(item => !item.expiryDate || item.expiryDate > now);
    if (validItems.length === 0) {
      return res.status(410).json({ success: false, message: 'Requested content has expired' });
    }

    const trimmedDeviceId = deviceId.trim();
    const safeDeviceName = typeof deviceName === 'string' && deviceName.trim()
      ? deviceName.trim().slice(0, 120)
      : 'Unknown Device';

    let session = await DeviceSession.findOne({ user: userId, deviceId: trimmedDeviceId });
    if (!session) {
      session = await DeviceSession.create({
        user: userId,
        deviceId: trimmedDeviceId,
        deviceName: safeDeviceName
      });
    } else if (!session.isActive) {
      return res.status(403).json({ success: false, message: 'Device session has been revoked' });
    }

    const downloadManifest = [];
    for (const item of validItems) {
      const secureUrl = await storageService.generateDownloadUrl(item, req.user);
      downloadManifest.push({
        contentId: item._id,
        courseId: item.course,
        chapterId: item.chapter,
        lessonId: item.lesson,
        contentType: item.contentType,
        downloadUrl: secureUrl,
        size: item.size,
        contentData: item.contentData
      });
    }

    res.status(200).json({
      success: true,
      data: downloadManifest
    });
  } catch (error) {
    logger.error('createDownloadRequest error: %s', error.message);
    res.status(500).json({ success: false, message: 'Failed to create download manifest' });
  }
};

exports.syncData = async (req, res) => {
  try {
    const { deviceId, items, lastSyncAt } = req.body;

    if (typeof deviceId !== 'string' || !deviceId.trim() || !Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'Invalid sync payload' });
    }

    const results = await syncEngine.processClientSync(getUserId(req), deviceId.trim(), {
      items,
      lastSyncAt
    });

    res.status(200).json({
      success: true,
      data: results
    });
  } catch (error) {
    logger.error('syncData error: %s', error.message);
    const status = error.message === 'Invalid device session' ? 403 : 500;
    res.status(status).json({
      success: false,
      message: status === 403 ? error.message : 'Sync failed'
    });
  }
};

exports.getOfflineStatus = async (req, res) => {
  try {
    const sessions = await DeviceSession.find({ user: getUserId(req), isActive: true });

    res.status(200).json({
      success: true,
      data: {
        activeDevices: sessions.length,
        sessions
      }
    });
  } catch (error) {
    logger.error('getOfflineStatus error: %s', error.message);
    res.status(500).json({ success: false, message: 'Failed to fetch offline status' });
  }
};

exports.streamContent = async (req, res) => {
  try {
    const { contentId } = req.params;
    const { token } = req.query;

    if (!contentId || !mongoose.Types.ObjectId.isValid(contentId)) {
      return res.status(400).json({ success: false, message: 'Invalid contentId' });
    }
    if (typeof token !== 'string' || !token) {
      return res.status(401).json({ success: false, message: 'Access token required' });
    }

    const validation = storageService.validateSecureToken(token);
    if (!validation.valid) {
      return res.status(401).json({ success: false, message: validation.error });
    }

    const currentUserId = String(getUserId(req) || '');
    if (!currentUserId || String(validation.userId) !== currentUserId) {
      return res.status(403).json({ success: false, message: 'Token does not belong to this user' });
    }

    if (String(validation.contentId) !== String(contentId)) {
      return res.status(403).json({ success: false, message: 'Token not valid for this content' });
    }

    const content = await DownloadableContent.findById(contentId);
    if (!content) {
      return res.status(404).json({ success: false, message: 'Content not found' });
    }

    if (content.accessPermission !== 'Public' && !isPrivileged(req)) {
      const enrolled = await Enrollment.exists({
        student: currentUserId,
        course: content.course,
        status: { $in: ['Active', 'Completed'] }
      });
      if (!enrolled) {
        return res.status(403).json({ success: false, message: 'Not enrolled in this course' });
      }
    }

    res.status(200).json({
      success: true,
      message: `Streaming content for ${content.contentType}`,
      mockStreamUrl: content.fileUrl
    });
  } catch (error) {
    logger.error('streamContent error: %s', error.message);
    res.status(500).json({ success: false, message: 'Failed to stream content' });
  }
};
