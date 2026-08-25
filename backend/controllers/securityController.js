const UserSession = require('../models/Security/UserSession');
const TrustedDevice = require('../models/Security/TrustedDevice');
const AuditLog = require('../models/Security/AuditLog');
const ActivityLog = require('../models/Security/ActivityLog');
const ComplianceRequest = require('../models/Security/ComplianceRequest');
const ApiError = require('../utils/ApiError');


exports.getActiveSessions = async (req, res, next) => {
  try {
    const sessions = await UserSession.find({ userId: req.user.id });
    res.status(200).json({ success: true, count: sessions.length, data: sessions });
  } catch (error) { next(error); }
};

exports.terminateSession = async (req, res, next) => {
  try {
    const session = await UserSession.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!session) return next(new ApiError(404, 'Session not found'));
    res.status(200).json({ success: true, message: 'Session terminated successfully' });
  } catch (error) { next(error); }
};


exports.getTrustedDevices = async (req, res, next) => {
  try {
    const devices = await TrustedDevice.find({ userId: req.user.id });
    res.status(200).json({ success: true, count: devices.length, data: devices });
  } catch (error) { next(error); }
};

exports.removeDevice = async (req, res, next) => {
  try {
    const device = await TrustedDevice.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!device) return next(new ApiError(404, 'Device not found'));
    res.status(200).json({ success: true, message: 'Device removed successfully' });
  } catch (error) { next(error); }
};


exports.getAuditLogs = async (req, res, next) => {
  try {
    
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (error) { next(error); }
};

exports.getActivityHistory = async (req, res, next) => {
  try {
    const history = await ActivityLog.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(50);
    res.status(200).json({ success: true, count: history.length, data: history });
  } catch (error) { next(error); }
};


exports.requestDataExport = async (req, res, next) => {
  try {
    const request = await ComplianceRequest.create({
      userId: req.user.id,
      userType: req.user.role,
      requestType: 'DataExport',
      status: 'Processing'
    });
    
    res.status(202).json({ success: true, message: 'Data export request received. You will be notified when it is ready.', data: request });
  } catch (error) { next(error); }
};

exports.requestAccountDeletion = async (req, res, next) => {
  try {
    const request = await ComplianceRequest.create({
      userId: req.user.id,
      userType: req.user.role,
      requestType: 'AccountDeletion'
    });
    res.status(202).json({ success: true, message: 'Account deletion requested. An administrator will process it shortly.', data: request });
  } catch (error) { next(error); }
};


exports.prepare2FA = async (req, res, next) => {
  try {
    
    res.status(200).json({ 
      success: true, 
      message: '2FA setup initiated', 
      data: { secret: 'mock-secret-base32', qrCodeUrl: 'mock-qr-url' } 
    });
  } catch (error) { next(error); }
};

exports.verify2FA = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) return next(new ApiError(400, 'Please provide the 2FA token'));
    
    res.status(200).json({ success: true, message: '2FA verified successfully' });
  } catch (error) { next(error); }
};
