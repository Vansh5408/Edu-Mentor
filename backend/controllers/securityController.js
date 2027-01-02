const mongoose = require('mongoose');
const UserSession = require('../models/Security/UserSession');
const TrustedDevice = require('../models/Security/TrustedDevice');
const AuditLog = require('../models/Security/AuditLog');
const ActivityLog = require('../models/Security/ActivityLog');
const ComplianceRequest = require('../models/Security/ComplianceRequest');
const ApiError = require('../utils/ApiError');

const ALLOWED_USER_TYPES = ['Student', 'Teacher', 'Admin', 'Parent'];
const ALLOWED_AUDIT_RESULTS = ['Success', 'Failure', 'Warning'];

const getUserId = (req) => {
  const id = req.user && (req.user.id || req.user._id);
  if (!id) throw new ApiError(401, 'Not authorized, authentication required');
  return id;
};

const normalizeUserType = (role) => {
  if (ALLOWED_USER_TYPES.includes(role)) return role;
  if (role === 'SuperAdmin' || role === 'Institute Owner') return 'Admin';
  return null;
};

const isAdminRole = (role) => role === 'Admin' || role === 'SuperAdmin' || role === 'Institute Owner';

exports.getActiveSessions = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const sessions = await UserSession.find({ userId }).select('-tokenHash');
    res.status(200).json({ success: true, count: sessions.length, data: sessions });
  } catch (error) { next(error); }
};

exports.terminateSession = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(new ApiError(400, 'Invalid session ID'));
    }
    const session = await UserSession.findOneAndDelete({ _id: req.params.id, userId });
    if (!session) return next(new ApiError(404, 'Session not found'));
    res.status(200).json({ success: true, message: 'Session terminated successfully' });
  } catch (error) { next(error); }
};


exports.getTrustedDevices = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const devices = await TrustedDevice.find({ userId });
    res.status(200).json({ success: true, count: devices.length, data: devices });
  } catch (error) { next(error); }
};

exports.removeDevice = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(new ApiError(400, 'Invalid device ID'));
    }
    const device = await TrustedDevice.findOneAndDelete({ _id: req.params.id, userId });
    if (!device) return next(new ApiError(404, 'Device not found'));
    res.status(200).json({ success: true, message: 'Device removed successfully' });
  } catch (error) { next(error); }
};


exports.getAuditLogs = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const filter = {};

    if (!isAdminRole(req.user.role)) {
      filter.actorId = userId;
    } else if (req.query && req.query.actorId !== undefined) {
      if (typeof req.query.actorId !== 'string' || !mongoose.Types.ObjectId.isValid(req.query.actorId)) {
        return next(new ApiError(400, 'Invalid actorId filter'));
      }
      filter.actorId = req.query.actorId;
    }

    if (req.query && req.query.action !== undefined) {
      if (typeof req.query.action !== 'string') {
        return next(new ApiError(400, 'Invalid action filter'));
      }
      if (req.query.action.trim()) filter.action = req.query.action.trim();
    }
    if (req.query && req.query.entity !== undefined) {
      if (typeof req.query.entity !== 'string') {
        return next(new ApiError(400, 'Invalid entity filter'));
      }
      if (req.query.entity.trim()) filter.entity = req.query.entity.trim();
    }
    if (req.query && req.query.result !== undefined) {
      if (typeof req.query.result !== 'string' || !ALLOWED_AUDIT_RESULTS.includes(req.query.result)) {
        return next(new ApiError(400, 'Invalid result filter'));
      }
      filter.result = req.query.result;
    }

    const limit = Math.min(100, Math.max(1, parseInt(req.query && req.query.limit, 10) || 100));
    const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(limit);
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (error) { next(error); }
};

exports.getActivityHistory = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const limit = Math.min(100, Math.max(1, parseInt(req.query && req.query.limit, 10) || 50));
    const history = await ActivityLog.find({ userId }).sort({ createdAt: -1 }).limit(limit);
    res.status(200).json({ success: true, count: history.length, data: history });
  } catch (error) { next(error); }
};


exports.requestDataExport = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const userType = normalizeUserType(req.user.role);
    if (!userType) return next(new ApiError(403, 'Unsupported user role for compliance request'));

    const request = await ComplianceRequest.create({
      userId,
      userType,
      requestType: 'DataExport',
      status: 'Processing'
    });
    
    res.status(202).json({ success: true, message: 'Data export request received. You will be notified when it is ready.', data: request });
  } catch (error) { next(error); }
};

exports.requestAccountDeletion = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const userType = normalizeUserType(req.user.role);
    if (!userType) return next(new ApiError(403, 'Unsupported user role for compliance request'));

    const request = await ComplianceRequest.create({
      userId,
      userType,
      requestType: 'AccountDeletion'
    });
    res.status(202).json({ success: true, message: 'Account deletion requested. An administrator will process it shortly.', data: request });
  } catch (error) { next(error); }
};


exports.prepare2FA = async (req, res, next) => {
  return next(new ApiError(501, 'Two-factor authentication setup is not implemented yet'));
};

exports.verify2FA = async (req, res, next) => {
  return next(new ApiError(501, 'Two-factor authentication verification is not implemented yet'));
};
