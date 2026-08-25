const AnalyticsEngine = require('../services/AnalyticsEngine');
const IncidentManager = require('../services/IncidentManager');
const SystemHealth = require('../models/SystemHealth');
const ServiceStatus = require('../models/ServiceStatus');
const ErrorLog = require('../models/ErrorLog');
const AlertRule = require('../models/AlertRule');
const AlertNotification = require('../models/AlertNotification');
const PerformanceLog = require('../models/PerformanceLog');
const Incident = require('../models/Incident');
const SLAMetric = require('../models/SLAMetric');

exports.getDashboard = async (req, res) => {
  try {
    const [health, incidents, businessStats] = await Promise.all([
      SystemHealth.findOne().sort({ timestamp: -1 }),
      Incident.find({ status: { $ne: 'Resolved' } }).limit(5).sort({ startedAt: -1 }),
      AnalyticsEngine.getBusinessIntelligence()
    ]);

    res.status(200).json({
      success: true,
      data: { health, activeIncidents: incidents, businessStats }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getServices = async (req, res) => {
  try {
    const services = await ServiceStatus.find();
    res.status(200).json({ success: true, count: services.length, data: services });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getErrors = async (req, res) => {
  try {
    const errors = await ErrorLog.find().sort({ timestamp: -1 }).limit(100);
    res.status(200).json({ success: true, count: errors.length, data: errors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getPerformance = async (req, res) => {
  try {
    const logs = await PerformanceLog.find().sort({ timestamp: -1 }).limit(100);
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createAlertRule = async (req, res) => {
  try {
    const rule = new AlertRule(req.body);
    await rule.save();
    res.status(201).json({ success: true, data: rule });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAlerts = async (req, res) => {
  try {
    const alerts = await AlertNotification.find().sort({ triggeredAt: -1 }).limit(50);
    res.status(200).json({ success: true, count: alerts.length, data: alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getIncidents = async (req, res) => {
  try {
    const incidents = await Incident.find().populate('ownerId', 'name').sort({ startedAt: -1 }).limit(50);
    res.status(200).json({ success: true, count: incidents.length, data: incidents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getBusinessIntelligence = async (req, res) => {
  try {
    const data = await AnalyticsEngine.getBusinessIntelligence();
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAIPerformance = async (req, res) => {
  try {
    const data = await AnalyticsEngine.getAIPerformance();
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getSLAMetrics = async (req, res) => {
  try {
    const metrics = await SLAMetric.find().sort({ createdAt: -1 }).limit(50);
    res.status(200).json({ success: true, count: metrics.length, data: metrics });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
