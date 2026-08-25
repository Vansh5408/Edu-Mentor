const iamEngine = require('../services/iamEngineService');
const auditService = require('../services/auditService');

const requireIAM = (requiredPermission) => {
    return async (req, res, next) => {
        try {
            
            if (!req.user) return res.status(401).json({ success: false, message: 'Not authenticated' });
            
            
            const organizationId = req.tenant?._id; 
            if (!organizationId) return res.status(403).json({ success: false, message: 'Organization scope missing' });

            
            if (req.user.role === 'Admin' || req.user.role === 'Institute Owner') {
                return next();
            }

            
            const hasAccess = await iamEngine.checkPermission(req.user._id, organizationId, requiredPermission);
            
            if (hasAccess) {
                return next();
            }

            
            await auditService.logEvent({
                organizationId,
                userId: req.user._id,
                action: 'PERMISSION_DENIED',
                resource: requiredPermission,
                ipAddress: req.ip,
                userAgent: req.headers['user-agent'],
                status: 'Warning',
                details: { method: req.method, path: req.path }
            });

            return res.status(403).json({ success: false, message: `Access Denied. Requires IAM permission: ${requiredPermission}` });
            
        } catch (error) {
            next(error);
        }
    };
};

module.exports = requireIAM;
