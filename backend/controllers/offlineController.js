const DownloadableContent = require('../models/Offline/DownloadableContent');
const DeviceSession = require('../models/Offline/DeviceSession');
const SyncQueue = require('../models/Offline/SyncQueue');
const syncEngine = require('../services/Offline/syncEngine');
const storageService = require('../services/Offline/storageService');
const Course = require('../models/Course/Course');
const Lesson = require('../models/Lesson/Lesson');
const crypto = require('crypto');


exports.getAvailableContent = async (req, res) => {
  try {
    const { courseId } = req.query;
    const filter = {};
    if (courseId) {
      filter.course = courseId;
    }
    
    
    const content = await DownloadableContent.find(filter)
      .populate('chapter', 'title')
      .populate('lesson', 'title type');
      
    res.status(200).json({
      success: true,
      data: content
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.createDownloadRequest = async (req, res) => {
  try {
    const { contentIds, deviceId, deviceName } = req.body;
    
    if (!deviceId) {
      return res.status(400).json({ success: false, message: 'deviceId is required' });
    }

    
    let session = await DeviceSession.findOne({ user: req.user._id, deviceId });
    if (!session) {
      session = await DeviceSession.create({
        user: req.user._id,
        deviceId,
        deviceName: deviceName || 'Unknown Device'
      });
    }

    const contentItems = await DownloadableContent.find({ _id: { $in: contentIds } });
    
    
    const downloadManifest = [];
    for (const item of contentItems) {
      
      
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
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.syncData = async (req, res) => {
  try {
    const { deviceId, items, lastSyncAt } = req.body;
    
    if (!deviceId || !items || !Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'Invalid sync payload' });
    }

    const results = await syncEngine.processClientSync(req.user._id, deviceId, {
      items,
      lastSyncAt
    });

    res.status(200).json({
      success: true,
      data: results
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.getOfflineStatus = async (req, res) => {
  try {
    const sessions = await DeviceSession.find({ user: req.user._id, isActive: true });
    
    
    
    
    res.status(200).json({
      success: true,
      data: {
        activeDevices: sessions.length,
        sessions
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.streamContent = async (req, res) => {
  try {
    const { contentId } = req.params;
    const { token } = req.query;
    
    if (!token) {
      return res.status(401).json({ success: false, message: 'Access token required' });
    }
    
    const validation = storageService.validateSecureToken(token);
    if (!validation.valid) {
      return res.status(401).json({ success: false, message: validation.error });
    }
    
    if (validation.contentId !== contentId) {
      return res.status(403).json({ success: false, message: 'Token not valid for this content' });
    }
    
    const content = await DownloadableContent.findById(contentId);
    if (!content) {
      return res.status(404).json({ success: false, message: 'Content not found' });
    }
    
    
    
    res.status(200).json({
      success: true,
      message: `Streaming content for ${content.contentType}`,
      mockStreamUrl: content.fileUrl
    });
    
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
