const ApiError = require('../utils/ApiError');

const ROLE_ALIAS_MAP = {
  student: 'Student',
  teacher: 'Teacher',
  admin: 'Admin',
  parent: 'Parent',
  superadmin: 'SuperAdmin',
  'super-admin': 'SuperAdmin',
  'institute owner': 'Institute Owner',
  institute_owner: 'Institute Owner'
};

const normalizeRole = (role) => {
  if (typeof role !== 'string') return '';
  const trimmed = role.trim();
  if (!trimmed) return '';
  return ROLE_ALIAS_MAP[trimmed.toLowerCase()] || trimmed;
};

const roleMiddleware = (...roles) => {
  const allowedRoles = new Set(
    roles
      .flat()
      .map(normalizeRole)
      .filter(Boolean)
      .map((r) => r.toLowerCase())
  );

  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Not authorized, authentication required'));
    }

    const userRole = normalizeRole(req.user.role).toLowerCase();
    if (!userRole || !allowedRoles.has(userRole)) {
      return next(new ApiError(403, 'Forbidden: Insufficient permissions'));
    }

    next();
  };
};

roleMiddleware.normalizeRole = normalizeRole;

module.exports = roleMiddleware;
