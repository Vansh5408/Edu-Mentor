const iamEngine = require('../services/iamEngineService');
const auditService = require('../services/auditService');
const { normalizeRole } = require('./roleMiddleware');

const requireIAM = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
      }

      const canonicalRole = normalizeRole(req.user.role);
      if (canonicalRole === 'Admin' || canonicalRole === 'SuperAdmin' || canonicalRole === 'Institute Owner') {
        return next();
      }

      const organizationId = req.tenant && req.tenant._id;
      if (!organizationId) {
        return res.status(403).json({ success: false, message: 'Organization scope missing' });
      }

      const userId = req.user._id || req.user.id;
      const hasAccess = await iamEngine.checkPermission(userId, organizationId, requiredPermission);

      if (hasAccess) {
        return next();
      }

      try {
        await auditService.logEvent({
          organizationId,
          userId,
          action: 'PERMISSION_DENIED',
          resource: requiredPermission,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          status: 'Warning',
          details: { method: req.method, path: req.path }
        });
      } catch (_auditError) {
        // Non-fatal audit logging failure
      }

      return res.status(403).json({
        success: false,
        message: `Access Denied. Requires IAM permission: ${requiredPermission}`
      });
    } catch (error) {
      return next(error);
    }
  };
};

module.exports = requireIAM;
