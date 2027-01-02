const net = require('net');
const mongoose = require('mongoose');
const tenantContext = require('../utils/tenantContext');
const Tenant = require('../models/Tenant');
const TenantDomain = require('../models/TenantDomain');
const { getDefaultTenantSlug } = require('../services/tenantService');
const logger = require('../utils/logger');

const SKIP_PATHS = ['/api/v1/health', '/api/v1/metrics', '/api-docs', '/health', '/uploads'];
const PLATFORM_HOST_SUFFIXES = ['.onrender.com', '.vercel.app', '.railway.app', '.fly.dev', '.herokuapp.com'];
const DEFAULT_TENANT_CACHE_TTL_MS = 60 * 1000;

const defaultTenantCache = new Map();

const normalizeHostname = (hostname) => {
  if (!hostname) return '';
  return String(hostname).trim().toLowerCase().replace(/^\[|\]$/g, '');
};

const isLocalOrIpHost = (hostname) => {
  const lower = normalizeHostname(hostname);
  if (!lower || lower === 'localhost' || lower === '::1') return true;
  return net.isIP(lower) !== 0;
};

const isPlatformHost = (hostname) => {
  const lower = normalizeHostname(hostname);
  return PLATFORM_HOST_SUFFIXES.some((suffix) => lower.endsWith(suffix));
};

const getDefaultTenantCached = async (slug) => {
  if (!slug) return null;
  const now = Date.now();
  const useCache = process.env.NODE_ENV !== 'test';
  if (useCache) {
    const cached = defaultTenantCache.get(slug);
    if (cached && cached.expiresAt > now) {
      return cached.tenant;
    }
  }

  const tenant = await Tenant.findOne({ slug });
  if (useCache) {
    defaultTenantCache.set(slug, {
      tenant: tenant || null,
      expiresAt: now + DEFAULT_TENANT_CACHE_TTL_MS,
    });
  }
  return tenant || null;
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
    } else if (isPlatformHost(hostname)) {
      // Avoid 2 per-request DB misses on PaaS deployment hosts (e.g. *.onrender.com)
      const fallbackSlug = getDefaultTenantSlug() || 'default';
      tenant = await getDefaultTenantCached(fallbackSlug);
    } else if (isLocalOrIpHost(hostname)) {
      const defaultSlug = getDefaultTenantSlug();
      if (defaultSlug) {
        tenant = await getDefaultTenantCached(defaultSlug);
      }
    } else {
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
