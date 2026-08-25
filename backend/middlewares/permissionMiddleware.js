const SecurityPolicy = require('../models/Security/SecurityPolicy');
const ApiError = require('../utils/ApiError');

const requirePermission = (moduleName, action) => {
  return async (req, res, next) => {
    try {
      const userRole = req.user.role; 
      
      
      if (userRole === 'Admin') return next();

      const policy = await SecurityPolicy.findOne({ role: userRole });
      if (!policy) {
        return next(new ApiError(403, 'Access denied. No security policy found for your role.'));
      }

      const permissions = policy.permissions[moduleName];
      if (!permissions || !permissions.includes(action)) {
        return next(new ApiError(403, `Access denied. Requires '${action}' permission on '${moduleName}'.`));
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = { requirePermission };
