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
    const studentId = req.params.id === 'me' ? req.user.id : req.params.id;
    
    
    if (req.user.role === 'Student' && req.user.id !== studentId) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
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
    const teacherId = req.params.id === 'me' ? req.user.id : req.params.id;
    
    if (req.user.role === 'Teacher' && req.user.id !== teacherId) {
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
