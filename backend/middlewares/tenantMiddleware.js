const net = require('net');
const mongoose = require('mongoose');
const tenantContext = require('../utils/tenantContext');
const Tenant = require('../models/Tenant');
const TenantDomain = require('../models/TenantDomain');
const { getDefaultTenantSlug } = require('../services/tenantService');
const logger = require('../utils/logger');

const SKIP_PATHS = ['/api/v1/health', '/api/v1/metrics', '/api-docs', '/health', '/uploads'];

const normalizeHostname = (hostname) => {
  if (!hostname) return '';
  return String(hostname).trim().toLowerCase().replace(/^\[|\]$/g, '');
};

const isLocalOrIpHost = (hostname) => {
  const lower = normalizeHostname(hostname);
  if (!lower || lower === 'localhost' || lower === '::1') return true;
  return net.isIP(lower) !== 0;
};

exports.resolveTenant = async (req, res, next) => {
  try {
    if (SKIP_PATHS.some((prefix) => req.path.startsWith(prefix))) {
      return next();
    }

    const rawHeaderTenantId = req.headers['x-tenant-id'];
    const hasTenantHeader = rawHeaderTenantId !== undefined;
    const headerTenantId = typeof rawHeaderTenantId === 'string' ? rawHeaderTenantId.trim() : '';

    if (hasTenantHeader && (!headerTenantId || !mongoose.Types.ObjectId.isValid(headerTenantId))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid x-tenant-id header format',
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return next();
    }

    let tenant = null;
    const hostname = normalizeHostname(req.hostname);

    if (hasTenantHeader) {
      tenant = await Tenant.findById(headerTenantId);
      if (!tenant) {
        return res.status(404).json({
          success: false,
          message: 'Tenant not found',
        });
      }
    } else if (!isLocalOrIpHost(hostname)) {
      const domainMapping = await TenantDomain.findOne({
        domain: hostname,
        status: 'active',
      }).populate('tenantId');

      if (domainMapping && domainMapping.tenantId) {
        tenant = domainMapping.tenantId;
      } else {
        const parts = hostname.split('.');
        if (parts.length > 2) {
          const slug = parts[0].toLowerCase();
          tenant = await Tenant.findOne({ slug });
        }
      }
    } else {
      const defaultSlug = getDefaultTenantSlug();
      if (defaultSlug) {
        tenant = await Tenant.findOne({ slug: defaultSlug });
      }
    }

    if (!tenant) {
      return next();
    }

    if (tenant.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Organization account is suspended or deleted.',
      });
    }

    req.tenant = tenant;

    return tenantContext.run(tenant._id, () => {
      next();
    });
  } catch (error) {
    logger.error('Error resolving tenant:', error);
    return next(error);
  }
};
