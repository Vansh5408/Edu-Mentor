const Tenant = require('../models/Tenant');
const TenantSettings = require('../models/TenantSettings');
const TenantTheme = require('../models/TenantTheme');
const TenantSubscription = require('../models/TenantSubscription');
const logger = require('../utils/logger');

const DEV_DEFAULT_TENANT_SLUG = 'default';
const DEFAULT_SUBSCRIPTION_DAYS = 365;

const getDefaultTenantSlug = () => {
  const configured = (process.env.DEFAULT_TENANT_SLUG || '').trim().toLowerCase();
  if (configured) return configured;
  return process.env.NODE_ENV === 'production' ? null : DEV_DEFAULT_TENANT_SLUG;
};

const upsertIfMissing = async (Model, filter, insertDoc) => {
  try {
    return await Model.findOneAndUpdate(
      filter,
      { $setOnInsert: insertDoc },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
  } catch (err) {
    if (err && err.code === 11000) {
      return Model.findOne(filter);
    }
    throw err;
  }
};

const ensureDefaultTenant = async () => {
  const slug = getDefaultTenantSlug();
  if (!slug) {
    return null;
  }

  const displayName = (process.env.DEFAULT_TENANT_NAME || 'EduMentor').trim() || 'EduMentor';
  const organizationName = (process.env.DEFAULT_TENANT_ORG_NAME || displayName).trim() || displayName;
  const email = (process.env.DEFAULT_TENANT_EMAIL || 'admin@edumentor.com').trim();
  const plan = 'Free Trial';

  const tenant = await upsertIfMissing(
    Tenant,
    { slug },
    {
      organizationName,
      displayName,
      slug,
      email,
      subscriptionPlan: plan,
      status: 'active',
    }
  );

  if (!tenant) {
    return null;
  }

  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + DEFAULT_SUBSCRIPTION_DAYS);

  await Promise.all([
    upsertIfMissing(
      TenantSettings,
      { tenantId: tenant._id },
      {
        tenantId: tenant._id,
        brandName: tenant.displayName,
        landingPage: {
          enabled: true,
          heroTitle: tenant.displayName,
          heroSubtitle: 'Interactive learning platform for students, teachers, and admins.',
        },
      }
    ),
    upsertIfMissing(
      TenantTheme,
      { tenantId: tenant._id },
      {
        tenantId: tenant._id,
      }
    ),
    upsertIfMissing(
      TenantSubscription,
      { tenantId: tenant._id },
      {
        tenantId: tenant._id,
        plan: tenant.subscriptionPlan || plan,
        expiryDate,
      }
    ),
  ]);

  logger.info(`Default tenant ready (slug: ${tenant.slug})`);
  return tenant;
};

module.exports = {
  getDefaultTenantSlug,
  ensureDefaultTenant,
};
