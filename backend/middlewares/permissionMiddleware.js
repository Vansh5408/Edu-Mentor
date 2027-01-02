const SecurityPolicy = require('../models/Security/SecurityPolicy');
const ApiError = require('../utils/ApiError');
const { normalizeRole } = require('./roleMiddleware');

const requirePermission = (moduleName, action) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return next(new ApiError(401, 'Not authorized, authentication required'));
      }

      const userRole = normalizeRole(req.user.role);
      if (userRole === 'Admin' || userRole === 'SuperAdmin') {
        return next();
      }

      const escapedRole = String(userRole).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const policy = await SecurityPolicy.findOne({
        role: { $regex: new RegExp(`^${escapedRole}$`, 'i') }
      });
      if (!policy || !policy.permissions) {
        return next(new ApiError(403, 'Access denied. No security policy found for your role.'));
      }

      const permissions = policy.permissions[moduleName];
      if (!Array.isArray(permissions) || !permissions.includes(action)) {
        return next(new ApiError(403, `Access denied. Requires '${action}' permission on '${moduleName}'.`));
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
};

module.exports = { requirePermission };
