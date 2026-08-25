const PrivacyPolicy = require('../models/PrivacyPolicy');
const ConsentRecord = require('../models/ConsentRecord');
const DataAccessRequest = require('../models/DataAccessRequest');
const PrivacyAudit = require('../models/PrivacyAudit');
const privacyEngine = require('../services/privacyEngine');
const complianceEngine = require('../services/complianceEngine');
const auditService = require('../services/auditService');

exports.getProfile = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : '000000000000000000000000'; 
    const preferences = await privacyEngine.getPreferences(userId);
    res.status(200).json({ success: true, data: preferences });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.createConsent = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : '000000000000000000000000';
    const { policyId, consentType, status } = req.body;

    const consent = new ConsentRecord({
      userId,
      policyId,
      consentType,
      status,
      grantedAt: status === 'Granted' ? new Date() : undefined,
      withdrawnAt: status === 'Withdrawn' ? new Date() : undefined,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });
    
    await consent.save();

    
    auditService.logPrivacyEvent({
      userId,
      targetUserId: userId,
      actionType: 'Consent Change',
      resourceType: 'Consent',
      resourceId: consent._id,
      details: { consentType, status }
    });

    res.status(201).json({ success: true, data: consent });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getRequests = async (req, res) => {
  try {
    const requests = await DataAccessRequest.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.createRequest = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : '000000000000000000000000';
    const { requestType, details } = req.body;

    const request = await privacyEngine.createDataAccessRequest(userId, requestType, details);

    auditService.logPrivacyEvent({
      userId,
      targetUserId: userId,
      actionType: 'Data Access',
      resourceType: 'DSAR',
      resourceId: request._id,
      details: { requestType }
    });

    res.status(201).json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await PrivacyAudit.find().sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.createPolicy = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : '000000000000000000000000';
    const policy = new PrivacyPolicy({
      ...req.body,
      createdBy: userId,
      publishedAt: req.body.status === 'Published' ? new Date() : undefined
    });
    
    await policy.save();
    res.status(201).json({ success: true, data: policy });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getComplianceDashboard = async (req, res) => {
  try {
    const metrics = await complianceEngine.getDashboardMetrics();
    res.status(200).json({ success: true, data: metrics });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
