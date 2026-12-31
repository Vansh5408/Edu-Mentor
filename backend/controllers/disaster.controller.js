const BackupEngine = require('../services/BackupEngine');
const RecoveryEngine = require('../services/RecoveryEngine');
const AuditService = require('../services/auditService');
const DisasterRecoveryPlan = require('../models/DisasterRecoveryPlan');
const SystemHealth = require('../models/SystemHealth');
const BackupPolicy = require('../models/BackupPolicy');

exports.createBackup = async (req, res) => {
  try {
    const { type, policyId } = req.body;
    const job = await BackupEngine.triggerBackup(req.user.tenantId, req.user._id, type, policyId);
    res.status(202).json({ success: true, data: job });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getBackups = async (req, res) => {
  try {
    const jobs = await BackupEngine.getBackupJobs(req.user.tenantId);
    res.status(200).json({ success: true, count: jobs.length, data: jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getSnapshots = async (req, res) => {
  try {
    const snapshots = await BackupEngine.getSnapshots(req.user.tenantId);
    res.status(200).json({ success: true, count: snapshots.length, data: snapshots });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.restoreData = async (req, res) => {
  try {
    const { snapshotId } = req.body;
    const execution = await RecoveryEngine.restoreFromSnapshot(req.user.tenantId, req.user._id, snapshotId);
    res.status(202).json({ success: true, data: execution });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getRecoveryPlans = async (req, res) => {
  try {
    const plans = await DisasterRecoveryPlan.find({ tenantId: req.user.tenantId });
    res.status(200).json({ success: true, count: plans.length, data: plans });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.runRecoveryTest = async (req, res) => {
  try {
    const { planId } = req.body;
    const execution = await RecoveryEngine.runRecoveryTest(req.user.tenantId, req.user._id, planId);
    res.status(202).json({ success: true, data: execution });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getSystemHealth = async (req, res) => {
  try {
    const health = await SystemHealth.findOne().sort({ timestamp: -1 });
    res.status(200).json({ success: true, data: health });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getRecoveryAuditLogs = async (req, res) => {
  try {
    const logs = await AuditService.getRecoveryAuditLogs(req.user.tenantId);
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getPolicies = async (req, res) => {
  try {
    const policies = await BackupPolicy.find({ $or: [{ tenantId: req.user.tenantId }, { tenantId: null }] });
    res.status(200).json({ success: true, count: policies.length, data: policies });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createPolicy = async (req, res) => {
  try {
    const policy = new BackupPolicy({ ...req.body, tenantId: req.user.tenantId });
    await policy.save();
    res.status(201).json({ success: true, data: policy });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
