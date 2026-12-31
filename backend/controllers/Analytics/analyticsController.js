const mongoose = require('mongoose');
const ParentStudentRelation = require('../../models/Parent/ParentStudentRelation');
const EventService = require('../../services/Analytics/eventService');
const AnalyticsEngine = require('../../services/Analytics/analyticsEngine');
const AIInsightsLayer = require('../../services/Analytics/aiInsightsLayer');
const ReportGenerator = require('../../services/Analytics/reportGenerator');

exports.trackEvent = async (req, res, next) => {
  try {
    const { eventType, entityId, entityType, metadata } = req.body;
    
    
    EventService.trackEvent({
      eventType,
      user: req.user.id,
      userModel: req.user.role,
      entityId,
      entityType,
      metadata
    });

    res.status(200).json({ success: true, message: 'Event tracked' });
  } catch (error) {
    next(error);
  }
};

exports.getStudentAnalytics = async (req, res, next) => {
  try {
    const requesterId = String(req.user.id || req.user._id);
    const role = String(req.user.role || '').toLowerCase();
    const studentId = req.params.id === 'me' ? requesterId : String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ success: false, message: 'Invalid student ID' });
    }

    if (role === 'student' && requesterId !== studentId) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    if (role === 'parent') {
      const relation = await ParentStudentRelation.findOne({
        parentRef: requesterId,
        studentRef: studentId,
        approvalStatus: 'Approved',
      }).lean();
      if (!relation) {
        return res.status(403).json({ success: false, message: 'Forbidden: student is not linked to this parent account' });
      }
    }

    const stats = await AnalyticsEngine.getStudentAnalytics(studentId);
    const insights = await AIInsightsLayer.generateStudentInsights(stats);

    res.status(200).json({ success: true, data: { stats, insights } });
  } catch (error) {
    next(error);
  }
};

exports.getTeacherAnalytics = async (req, res, next) => {
  try {
    const requesterId = String(req.user.id || req.user._id);
    const role = String(req.user.role || '').toLowerCase();
    const teacherId = req.params.id === 'me' ? requesterId : String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(teacherId)) {
      return res.status(400).json({ success: false, message: 'Invalid teacher ID' });
    }

    if (role === 'teacher' && requesterId !== teacherId) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const stats = await AnalyticsEngine.getTeacherAnalytics(teacherId);
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

exports.getPlatformAnalytics = async (req, res, next) => {
  try {
    
    const stats = await AnalyticsEngine.getPlatformAnalytics();
    const insights = await AIInsightsLayer.generateBusinessInsights(stats);
    
    res.status(200).json({ success: true, data: { stats, insights } });
  } catch (error) {
    next(error);
  }
};

exports.generateReport = async (req, res, next) => {
  try {
    const { type, format, parameters } = req.body;
    
    const report = await ReportGenerator.requestReport(req.user.id, req.user.role, type, format, parameters);
    res.status(201).json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
};

exports.getReports = async (req, res, next) => {
  try {
    const reports = await ReportGenerator.getUserReports(req.user.id);
    res.status(200).json({ success: true, data: reports });
  } catch (error) {
    next(error);
  }
};
