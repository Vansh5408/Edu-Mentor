const BackupEngine = require('../services/BackupEngine');
const RecoveryEngine = require('../services/RecoveryEngine');
const AuditService = require('../services/auditService');
const DisasterRecoveryPlan = require('../models/DisasterRecoveryPlan');
const SystemHealth = require('../models/SystemHealth');
const BackupPolicy = require('../models/BackupPolicy');

const requireTenantId = (req, res) => {
  const tenantId = req.tenant?._id || req.user?.tenantId;
  if (!tenantId) {
    res.status(403).json({ success: false, message: 'Tenant context is required' });
    return null;
  }
  return tenantId;
};

exports.createBackup = async (req, res) => {
  try {
    const tenantId = requireTenantId(req, res);
    if (!tenantId) return;
    const { type, policyId } = req.body || {};
    const job = await BackupEngine.triggerBackup(tenantId, req.user._id, type, policyId);
    res.status(202).json({ success: true, data: job });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getBackups = async (req, res) => {
  try {
    const tenantId = requireTenantId(req, res);
    if (!tenantId) return;
    const jobs = await BackupEngine.getBackupJobs(tenantId);
    res.status(200).json({ success: true, count: jobs.length, data: jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch backups' });
  }
};

exports.getSnapshots = async (req, res) => {
  try {
    const tenantId = requireTenantId(req, res);
    if (!tenantId) return;
    const snapshots = await BackupEngine.getSnapshots(tenantId);
    res.status(200).json({ success: true, count: snapshots.length, data: snapshots });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch snapshots' });
  }
};

exports.restoreData = async (req, res) => {
  try {
    const tenantId = requireTenantId(req, res);
    if (!tenantId) return;
    const { snapshotId } = req.body || {};
    if (!snapshotId) {
      return res.status(400).json({ success: false, message: 'snapshotId is required' });
    }
    const execution = await RecoveryEngine.restoreFromSnapshot(tenantId, req.user._id, snapshotId);
    res.status(202).json({ success: true, data: execution });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getRecoveryPlans = async (req, res) => {
  try {
    const tenantId = requireTenantId(req, res);
    if (!tenantId) return;
    const plans = await DisasterRecoveryPlan.find({ tenantId });
    res.status(200).json({ success: true, count: plans.length, data: plans });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch recovery plans' });
  }
};

exports.runRecoveryTest = async (req, res) => {
  try {
    const tenantId = requireTenantId(req, res);
    if (!tenantId) return;
    const { planId } = req.body || {};
    if (!planId) {
      return res.status(400).json({ success: false, message: 'planId is required' });
    }
    const execution = await RecoveryEngine.runRecoveryTest(tenantId, req.user._id, planId);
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
    res.status(500).json({ success: false, message: 'Failed to fetch system health' });
  }
};

exports.getRecoveryAuditLogs = async (req, res) => {
  try {
    const tenantId = requireTenantId(req, res);
    if (!tenantId) return;
    const logs = await AuditService.getRecoveryAuditLogs(tenantId);
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch audit logs' });
  }
};

exports.getPolicies = async (req, res) => {
  try {
    const tenantId = requireTenantId(req, res);
    if (!tenantId) return;
    const policies = await BackupPolicy.find({ $or: [{ tenantId }, { tenantId: null }] });
    res.status(200).json({ success: true, count: policies.length, data: policies });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch backup policies' });
  }
};

exports.createPolicy = async (req, res) => {
  try {
    const tenantId = requireTenantId(req, res);
    if (!tenantId) return;
    const {
      name,
      description,
      targetType,
      frequency,
      cronExpression,
      retentionDays,
      storageLocation,
      requiresEncryption,
      isActive
    } = req.body || {};

    const policy = new BackupPolicy({
      name,
      description,
      targetType,
      frequency,
      cronExpression,
      retentionDays,
      storageLocation,
      requiresEncryption,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      tenantId
    });
    await policy.save();
    res.status(201).json({ success: true, data: policy });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
