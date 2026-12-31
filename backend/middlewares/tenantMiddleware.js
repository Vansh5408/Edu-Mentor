const net = require('net');
const mongoose = require('mongoose');
const tenantContext = require('../utils/tenantContext');
const Tenant = require('../models/Tenant');
const TenantDomain = require('../models/TenantDomain');
const logger = require('../utils/logger');

const SKIP_PATHS = ['/api/v1/health', '/api/v1/metrics', '/api-docs', '/health', '/uploads'];

const isLocalOrIpHost = (hostname) => {
  if (!hostname) return true;
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower === '::1') return true;
  return net.isIP(lower) !== 0;
};

exports.resolveTenant = async (req, res, next) => {
  try {
    if (SKIP_PATHS.some((prefix) => req.path.startsWith(prefix))) {
      return next();
    }

    const headerTenantId = req.headers['x-tenant-id'];
    if (headerTenantId && !mongoose.Types.ObjectId.isValid(headerTenantId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid x-tenant-id header format',
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return next();
    }

    let tenantId = null;
    const hostname = req.hostname;

    if (headerTenantId) {
      const tenant = await Tenant.findById(headerTenantId);
      if (tenant) {
        tenantId = tenant._id;
        req.tenant = tenant;
      }
    } else if (!isLocalOrIpHost(hostname)) {
      const domainMapping = await TenantDomain.findOne({
        domain: hostname.toLowerCase(),
        status: 'active',
      }).populate('tenantId');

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
      return res.status(403).json({
        success: false,
        message: 'Organization account is suspended or deleted.',
      });
    }

    return tenantContext.run(tenantId, () => {
      next();
    });
  } catch (error) {
    logger.error('Error resolving tenant:', error);
    return next(error);
  }
};
