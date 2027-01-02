const LoginAttempt = require('../models/Security/LoginAttempt');
const SecurityPolicy = require('../models/Security/SecurityPolicy');
const ApiError = require('../utils/ApiError');

const normalizeEmail = (email) =>
  typeof email === 'string' ? email.trim().toLowerCase() : '';

const checkAccountLockout = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body && req.body.email);
    if (!email) return next();

    let maxAttempts = 5;
    const requestedRole = typeof (req.body && req.body.role) === 'string'
      ? req.body.role.trim()
      : '';
    if (requestedRole) {
      const escapedRole = requestedRole.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rolePolicy = await SecurityPolicy.findOne({
        role: { $regex: new RegExp(`^${escapedRole}$`, 'i') }
      }).lean();
      if (rolePolicy && rolePolicy.maxFailedLogins > 0) {
        maxAttempts = rolePolicy.maxFailedLogins;
      }
    }

    const windowStart = new Date(Date.now() - 15 * 60 * 1000);
    const failedAttempts = await LoginAttempt.countDocuments({
      email,
      success: false,
      timestamp: { $gte: windowStart }
    });

    if (failedAttempts >= maxAttempts) {
      return next(new ApiError(423, 'Account temporarily locked due to too many failed login attempts. Please try again later.'));
    }

    return next();
  } catch (error) {
    return next(error);
  }
};

const recordLoginAttempt = async (email, ipAddress, deviceFingerprint, success, failureReason = null) => {
  const normalized = normalizeEmail(email);
  if (!normalized) return;

  try {
    await LoginAttempt.create({
      email: normalized,
      ipAddress: ipAddress || 'unknown',
      deviceFingerprint: deviceFingerprint || undefined,
      success: Boolean(success),
      failureReason: failureReason || undefined
    });
  } catch (error) {
    // Non-fatal: login flow should not crash if audit logging fails
    if (process.env.NODE_ENV !== 'test') {
      console.error('Failed to record login attempt:', error.message);
    }
  }
};

const clearFailedAttempts = async (email) => {
  const normalized = normalizeEmail(email);
  if (!normalized) return;

  try {
    await LoginAttempt.deleteMany({ email: normalized, success: false });
  } catch (_error) {
    // Non-fatal
  }
};

module.exports = {
  checkAccountLockout,
  recordLoginAttempt,
  clearFailedAttempts
};
