const analyticsService = require('../services/analyticsService');
const responseFormatter = require('../utils/responseFormatter');
const EventLog = require('../models/EventLog');
const BusinessMetric = require('../models/BusinessMetric');
const DashboardLayout = require('../models/DashboardLayout');
const ReportDefinition = require('../models/ReportDefinition');
const reportEngineService = require('../services/reportEngineService');
const eventBusService = require('../services/eventBusService');

const getDashboardSummary = async (req, res) => {
  const summary = await analyticsService.getDashboardSummary(req.user.id);
  res.status(200).json(responseFormatter.success('Dashboard summary fetched', summary));
};

const getSubjectAnalytics = async (req, res) => {
  const subjects = await analyticsService.getSubjectAnalytics(req.user.id);
  res.status(200).json(responseFormatter.success('Subject analytics fetched', subjects));
};

const getStudyTimeAnalytics = async (req, res) => {
  const studyTime = await analyticsService.getStudyTimeAnalytics(req.user.id);
  res.status(200).json(responseFormatter.success('Study time fetched', studyTime));
};

const getQuizHistory = async (req, res) => {
  const history = await analyticsService.getQuizHistory(req.user.id);
  res.status(200).json(responseFormatter.success('Quiz history fetched', history));
};

const getRecommendations = async (req, res) => {
  const recommendations = await analyticsService.getRecommendations(req.user.id);
  res.status(200).json(responseFormatter.success('Recommendations fetched', recommendations));
};


const getEventStream = async (req, res, next) => {
    try {
        const events = await EventLog.find({ tenantId: req.tenant?._id })
            .sort({ timestamp: -1 })
            .limit(50);
        res.status(200).json({ success: true, data: events });
    } catch (error) { next(error); }
};


const getBusinessMetrics = async (req, res, next) => {
    try {
        const metrics = await BusinessMetric.find({});
        res.status(200).json({ success: true, data: metrics });
    } catch (error) { next(error); }
};


const getAvailableReports = async (req, res, next) => {
    try {
        const reports = await ReportDefinition.find({ tenantId: req.tenant?._id });
        res.status(200).json({ success: true, data: reports });
    } catch (error) { next(error); }
};

const runReport = async (req, res, next) => {
    try {
        const { reportId } = req.body;
        const execution = await reportEngineService.executeReport(reportId, req.tenant?._id);
        res.status(202).json({ success: true, data: execution });
    } catch (error) { next(error); }
};


const getDashboardLayout = async (req, res, next) => {
    try {
        let dashboard = await DashboardLayout.findOne({ 
            tenantId: req.tenant?._id, 
            roleTarget: req.user.role 
        });

        if (!dashboard) {
            dashboard = new DashboardLayout({
                tenantId: req.tenant?._id,
                roleTarget: req.user.role,
                name: `${req.user.role} Dashboard`,
                widgets: []
            });
            await dashboard.save();
        }

        res.status(200).json({ success: true, data: dashboard });
    } catch (error) { next(error); }
};

const updateDashboardLayout = async (req, res, next) => {
    try {
        const dashboard = await DashboardLayout.findOneAndUpdate(
            { tenantId: req.tenant?._id, roleTarget: req.user.role },
            { widgets: req.body.widgets },
            { new: true, upsert: true }
        );
        res.status(200).json({ success: true, data: dashboard });
    } catch (error) { next(error); }
};

module.exports = {
  getDashboardSummary,
  getSubjectAnalytics,
  getStudyTimeAnalytics,
  getQuizHistory,
  getRecommendations,
  getEventStream,
  getBusinessMetrics,
  getAvailableReports,
  runReport,
  getDashboardLayout,
  updateDashboardLayout
};
