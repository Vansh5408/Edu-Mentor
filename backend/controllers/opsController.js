const SystemHealth = require('../models/SystemHealth');
const ServiceStatus = require('../models/ServiceStatus');
const ApplicationMetric = require('../models/ApplicationMetric');
const Incident = require('../models/Incident');
const AlertRule = require('../models/AlertRule');
const ErrorLog = require('../models/ErrorLog');
const backupManagerService = require('../services/backupManagerService');
const healthEngineService = require('../services/healthEngineService');


exports.getSystemHealth = async (req, res, next) => {
    try {
        
        const health = await healthEngineService.executeHealthCheck();
        res.status(200).json({ success: true, data: health });
    } catch (error) { next(error); }
};

exports.getServiceStatus = async (req, res, next) => {
    try {
        const statuses = await ServiceStatus.find({});
        res.status(200).json({ success: true, data: statuses });
    } catch (error) { next(error); }
};


exports.getApplicationMetrics = async (req, res, next) => {
    try {
        const metrics = await ApplicationMetric.find().sort({ timestamp: -1 }).limit(100);
        res.status(200).json({ success: true, data: metrics });
    } catch (error) { next(error); }
};

exports.getErrorLogs = async (req, res, next) => {
    try {
        const logs = await ErrorLog.find().sort({ timestamp: -1 }).limit(50);
        res.status(200).json({ success: true, data: logs });
    } catch (error) { next(error); }
};


exports.getIncidents = async (req, res, next) => {
    try {
        const incidents = await Incident.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: incidents });
    } catch (error) { next(error); }
};

exports.createIncident = async (req, res, next) => {
    try {
        const incident = new Incident({
            ...req.body,
            ownerId: req.user._id,
            timeline: [{
                statusUpdate: 'Incident Opened',
                postedBy: req.user._id
            }]
        });
        await incident.save();
        res.status(201).json({ success: true, data: incident });
    } catch (error) { next(error); }
};


exports.getAlertRules = async (req, res, next) => {
    try {
        const alerts = await AlertRule.find({});
        res.status(200).json({ success: true, data: alerts });
    } catch (error) { next(error); }
};


exports.runBackup = async (req, res, next) => {
    try {
        const { type } = req.body;
        const job = await backupManagerService.runBackup(type);
        res.status(202).json({ success: true, data: job });
    } catch (error) { next(error); }
};
