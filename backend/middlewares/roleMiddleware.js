const ApiError = require('../utils/ApiError');

const roleMiddleware = (...roles) => {
  roles = roles.flat();
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, 'Forbidden: Insufficient permissions'));
    }
    next();
  };
};

module.exports = roleMiddleware;
