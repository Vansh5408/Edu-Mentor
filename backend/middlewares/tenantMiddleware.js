const tenantContext = require('../utils/tenantContext');
const Tenant = require('../models/Tenant');
const TenantDomain = require('../models/TenantDomain');
const logger = require('../utils/logger');

exports.resolveTenant = async (req, res, next) => {
  try {
    let tenantId = null;

    
    const headerTenantId = req.headers['x-tenant-id'];
    
    
    const hostname = req.hostname; 

    if (headerTenantId) {
      
      const tenant = await Tenant.findById(headerTenantId);
      if (tenant) {
        tenantId = tenant._id;
        req.tenant = tenant;
      }
    } else if (hostname) {
      
      
      
      
      
      
      const domainMapping = await TenantDomain.findOne({ domain: hostname.toLowerCase(), status: 'active' }).populate('tenantId');
      
      if (domainMapping && domainMapping.tenantId) {
        tenantId = domainMapping.tenantId._id;
        req.tenant = domainMapping.tenantId;
      } else {
        
        const parts = hostname.split('.');
        
        if (parts.length > 2) {
           const slug = parts[0];
           const tenant = await Tenant.findOne({ slug, status: 'active' });
           if (tenant) {
               tenantId = tenant._id;
               req.tenant = tenant;
           }
        }
      }
    }

    if (!tenantId) {
       
       
       
       return next();
    }

    
    if (req.tenant && req.tenant.status !== 'active') {
        return res.status(403).json({ success: false, message: 'Organization account is suspended or deleted.' });
    }

    
    tenantContext.run(tenantId, () => {
      next();
    });

  } catch (error) {
    logger.error('Error resolving tenant:', error);
    next(error);
  }
};
