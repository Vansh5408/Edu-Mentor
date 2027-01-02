const mongoose = require('mongoose');
const PrivacyPolicy = require('../models/PrivacyPolicy');
const ConsentRecord = require('../models/ConsentRecord');
const DataAccessRequest = require('../models/DataAccessRequest');
const PrivacyAudit = require('../models/PrivacyAudit');
const privacyEngine = require('../services/privacyEngine');
const complianceEngine = require('../services/complianceEngine');
const auditService = require('../services/auditService');

const ALLOWED_CONSENT_TYPES = ['User Consent', 'Parent Consent', 'Student Consent', 'Data Processing', 'Communication', 'AI Usage'];
const ALLOWED_CONSENT_STATUSES = ['Granted', 'Withdrawn', 'Expired'];
const ALLOWED_REQUEST_TYPES = ['View Data', 'Download Data', 'Update Data', 'Delete Data', 'Privacy Inquiry'];
const ALLOWED_REQUEST_STATUSES = ['Pending', 'In Review', 'Approved', 'Fulfilled', 'Rejected'];
const ALLOWED_POLICY_TYPES = ['Terms of Service', 'Privacy Policy', 'Cookie Policy', 'Data Processing Agreement', 'AI Usage Policy'];
const ALLOWED_POLICY_STATUSES = ['Draft', 'Published', 'Archived'];
const ALLOWED_AUDIT_ACTIONS = ['Data Access', 'Data Modification', 'Data Export', 'Consent Change', 'Policy Change', 'Admin Action', 'AI Data Usage'];
const ALLOWED_AUDIT_STATUSES = ['Success', 'Failed', 'Denied'];

const getAuthenticatedUserId = (req) => {
  const id = req.user && (req.user.id || req.user._id);
  return id || null;
};

const isAdminRole = (role) => role === 'Admin' || role === 'SuperAdmin' || role === 'Institute Owner';

const getErrorStatus = (error) => {
  if (error && (error.name === 'ValidationError' || error.name === 'CastError')) return 400;
  return 500;
};

exports.getProfile = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);
    if (!userId) return res.status(401).json({ success: false, error: 'Authentication required' });

    const preferences = await privacyEngine.getPreferences(userId);
    res.status(200).json({ success: true, data: preferences });
  } catch (error) {
    res.status(getErrorStatus(error)).json({ success: false, error: error.message });
  }
};

exports.createConsent = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);
    if (!userId) return res.status(401).json({ success: false, error: 'Authentication required' });

    const { policyId, consentType, status } = req.body || {};
    if (!policyId || typeof policyId !== 'string' || !mongoose.Types.ObjectId.isValid(policyId)) {
      return res.status(400).json({ success: false, error: 'Valid policyId is required' });
    }
    if (typeof consentType !== 'string' || !ALLOWED_CONSENT_TYPES.includes(consentType)) {
      return res.status(400).json({ success: false, error: 'Invalid consentType' });
    }
    if (typeof status !== 'string' || !ALLOWED_CONSENT_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    const policy = await PrivacyPolicy.findById(policyId).select('_id');
    if (!policy) {
      return res.status(404).json({ success: false, error: 'Privacy policy not found' });
    }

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
    res.status(getErrorStatus(error)).json({ success: false, error: error.message });
  }
};

exports.getRequests = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);
    if (!userId) return res.status(401).json({ success: false, error: 'Authentication required' });

    const filter = {};
    if (!isAdminRole(req.user.role)) {
      filter.userId = userId;
    } else if (req.query && req.query.userId !== undefined) {
      if (typeof req.query.userId !== 'string' || !mongoose.Types.ObjectId.isValid(req.query.userId)) {
        return res.status(400).json({ success: false, error: 'Invalid userId filter' });
      }
      filter.userId = req.query.userId;
    }

    if (req.query && req.query.status !== undefined) {
      if (typeof req.query.status !== 'string' || !ALLOWED_REQUEST_STATUSES.includes(req.query.status)) {
        return res.status(400).json({ success: false, error: 'Invalid status filter' });
      }
      filter.status = req.query.status;
    }
    if (req.query && req.query.requestType !== undefined) {
      if (typeof req.query.requestType !== 'string' || !ALLOWED_REQUEST_TYPES.includes(req.query.requestType)) {
        return res.status(400).json({ success: false, error: 'Invalid requestType filter' });
      }
      filter.requestType = req.query.requestType;
    }

    const limit = Math.min(100, Math.max(1, parseInt(req.query && req.query.limit, 10) || 100));
    const requests = await DataAccessRequest.find(filter).sort({ createdAt: -1 }).limit(limit);
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    res.status(getErrorStatus(error)).json({ success: false, error: error.message });
  }
};

exports.createRequest = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);
    if (!userId) return res.status(401).json({ success: false, error: 'Authentication required' });

    const { requestType, details } = req.body || {};
    if (typeof requestType !== 'string' || !ALLOWED_REQUEST_TYPES.includes(requestType)) {
      return res.status(400).json({ success: false, error: 'Invalid requestType' });
    }
    if (details !== undefined && typeof details !== 'string') {
      return res.status(400).json({ success: false, error: 'details must be a string' });
    }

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
    res.status(getErrorStatus(error)).json({ success: false, error: error.message });
  }
};

exports.getAuditLogs = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);
    if (!userId) return res.status(401).json({ success: false, error: 'Authentication required' });

    const filter = {};
    if (!isAdminRole(req.user.role)) {
      filter.$or = [{ userId }, { targetUserId: userId }];
    } else if (req.query && req.query.targetUserId !== undefined) {
      if (typeof req.query.targetUserId !== 'string' || !mongoose.Types.ObjectId.isValid(req.query.targetUserId)) {
        return res.status(400).json({ success: false, error: 'Invalid targetUserId filter' });
      }
      filter.targetUserId = req.query.targetUserId;
    }

    if (req.query && req.query.actionType !== undefined) {
      if (typeof req.query.actionType !== 'string' || !ALLOWED_AUDIT_ACTIONS.includes(req.query.actionType)) {
        return res.status(400).json({ success: false, error: 'Invalid actionType filter' });
      }
      filter.actionType = req.query.actionType;
    }
    if (req.query && req.query.status !== undefined) {
      if (typeof req.query.status !== 'string' || !ALLOWED_AUDIT_STATUSES.includes(req.query.status)) {
        return res.status(400).json({ success: false, error: 'Invalid status filter' });
      }
      filter.status = req.query.status;
    }

    const limit = Math.min(100, Math.max(1, parseInt(req.query && req.query.limit, 10) || 100));
    const logs = await PrivacyAudit.find(filter).sort({ createdAt: -1 }).limit(limit);
    res.status(200).json({ success: true, data: logs });
  } catch (error) {
    res.status(getErrorStatus(error)).json({ success: false, error: error.message });
  }
};

exports.createPolicy = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);
    if (!userId) return res.status(401).json({ success: false, error: 'Authentication required' });

    const { title, version, content, type, status = 'Draft' } = req.body || {};
    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ success: false, error: 'title is required' });
    }
    if (typeof version !== 'string' || !version.trim()) {
      return res.status(400).json({ success: false, error: 'version is required' });
    }
    if (typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ success: false, error: 'content is required' });
    }
    if (typeof type !== 'string' || !ALLOWED_POLICY_TYPES.includes(type)) {
      return res.status(400).json({ success: false, error: 'Invalid policy type' });
    }
    if (typeof status !== 'string' || !ALLOWED_POLICY_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid policy status' });
    }

    const policy = new PrivacyPolicy({
      title: title.trim(),
      version: version.trim(),
      content,
      type,
      status,
      createdBy: userId,
      publishedAt: status === 'Published' ? new Date() : undefined
    });
    
    await policy.save();
    res.status(201).json({ success: true, data: policy });
  } catch (error) {
    res.status(getErrorStatus(error)).json({ success: false, error: error.message });
  }
};

exports.getComplianceDashboard = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);
    if (!userId) return res.status(401).json({ success: false, error: 'Authentication required' });

    const metrics = await complianceEngine.getDashboardMetrics();
    res.status(200).json({ success: true, data: metrics });
  } catch (error) {
    res.status(getErrorStatus(error)).json({ success: false, error: error.message });
  }
};
