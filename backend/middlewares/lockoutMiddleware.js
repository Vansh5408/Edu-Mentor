const LoginAttempt = require('../models/Security/LoginAttempt');
const SecurityPolicy = require('../models/Security/SecurityPolicy');
const ApiError = require('../utils/ApiError');

const checkAccountLockout = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return next(); 

    
    let maxAttempts = 5;
    const adminPolicy = await SecurityPolicy.findOne({ role: 'Admin' });
    if (adminPolicy && adminPolicy.maxFailedLogins) {
      maxAttempts = adminPolicy.maxFailedLogins;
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

    next();
  } catch (error) {
    next(error);
  }
};

const recordLoginAttempt = async (email, ipAddress, deviceFingerprint, success, failureReason = null) => {
  try {
    await LoginAttempt.create({
      email,
      ipAddress,
      deviceFingerprint,
      success,
      failureReason
    });
  } catch (error) {
    console.error('Failed to record login attempt:', error);
  }
};

module.exports = { checkAccountLockout, recordLoginAttempt };
