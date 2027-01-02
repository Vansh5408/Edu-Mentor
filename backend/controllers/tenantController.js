const Tenant = require('../models/Tenant');
const TenantSettings = require('../models/TenantSettings');
const TenantTheme = require('../models/TenantTheme');
const TenantDomain = require('../models/TenantDomain');
const TenantSubscription = require('../models/TenantSubscription');
const logger = require('../utils/logger');
const { NotFoundError, BadRequestError } = require('../utils/AppError');

const ALLOWED_PLANS = ['Free Trial', 'Basic', 'Professional', 'Enterprise'];

const pickAllowed = (source, allowedKeys) => {
  const result = {};
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    return result;
  }
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
};

exports.createTenant = async (req, res, next) => {
  try {
    const { organizationName, displayName, slug, email, plan = 'Free Trial' } = req.body || {};

    if (typeof organizationName !== 'string' || !organizationName.trim()) {
      throw new BadRequestError('Organization name is required');
    }
    if (typeof displayName !== 'string' || !displayName.trim()) {
      throw new BadRequestError('Display name is required');
    }
    if (typeof slug !== 'string' || !slug.trim()) {
      throw new BadRequestError('Slug is required');
    }
    if (email !== undefined && (typeof email !== 'string' || !email.trim())) {
      throw new BadRequestError('Email must be a valid string');
    }
    if (typeof plan !== 'string' || !ALLOWED_PLANS.includes(plan)) {
      throw new BadRequestError('Invalid subscription plan');
    }

    const normalizedSlug = slug.trim().toLowerCase();
    const existingTenant = await Tenant.findOne({ slug: normalizedSlug });
    if (existingTenant) {
      throw new BadRequestError('Tenant with this slug already exists');
    }

    const tenant = new Tenant({
      organizationName: organizationName.trim(),
      displayName: displayName.trim(),
      slug: normalizedSlug,
      email: email ? email.trim() : undefined,
      subscriptionPlan: plan
    });

    await tenant.save();

    
    await TenantSettings.create({ tenantId: tenant._id, brandName: tenant.displayName });
    await TenantTheme.create({ tenantId: tenant._id });
    
    
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 30);
    
    await TenantSubscription.create({ 
      tenantId: tenant._id, 
      plan, 
      expiryDate 
    });

    

    res.status(201).json({ success: true, data: tenant });
  } catch (error) {
    logger.error('Error creating tenant:', error);
    next(error);
  }
};

exports.getTenants = async (req, res, next) => {
  try {
    const tenants = await Tenant.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: tenants });
  } catch (error) {
    logger.error('Error fetching tenants:', error);
    next(error);
  }
};





exports.getTenantSettings = async (req, res, next) => {
  try {
    
    if (!req.tenant) {
      throw new BadRequestError('Tenant context missing');
    }

    const settings = await TenantSettings.findOne({ tenantId: req.tenant._id });
    const theme = await TenantTheme.findOne({ tenantId: req.tenant._id });
    const subscription = await TenantSubscription.findOne({ tenantId: req.tenant._id });

    res.status(200).json({ 
      success: true, 
      data: {
         tenant: req.tenant,
         settings,
         theme,
         subscription
      } 
    });
  } catch (error) {
    logger.error('Error fetching tenant settings:', error);
    next(error);
  }
};

exports.updateTenantSettings = async (req, res, next) => {
  try {
    if (!req.tenant) {
      throw new BadRequestError('Tenant context missing');
    }
    const updateData = pickAllowed(req.body, [
      'brandName',
      'logo',
      'language',
      'timezone',
      'academicSession'
    ]);
    if (req.body && typeof req.body.themeColors === 'object' && !Array.isArray(req.body.themeColors) && req.body.themeColors !== null) {
      updateData.themeColors = pickAllowed(req.body.themeColors, ['primary', 'secondary', 'accent']);
    }
    if (req.body && typeof req.body.emailTemplates === 'object' && !Array.isArray(req.body.emailTemplates) && req.body.emailTemplates !== null) {
      updateData.emailTemplates = pickAllowed(req.body.emailTemplates, ['welcome', 'passwordReset', 'certificate']);
    }
    if (req.body && typeof req.body.landingPage === 'object' && !Array.isArray(req.body.landingPage) && req.body.landingPage !== null) {
      updateData.landingPage = pickAllowed(req.body.landingPage, ['enabled', 'heroTitle', 'heroSubtitle']);
    }
    if (req.body && typeof req.body.homepageBanner === 'object' && !Array.isArray(req.body.homepageBanner) && req.body.homepageBanner !== null) {
      updateData.homepageBanner = pickAllowed(req.body.homepageBanner, ['enabled', 'text', 'link']);
    }
    if (req.body && Object.prototype.hasOwnProperty.call(req.body, 'navigation') && req.body.navigation !== undefined) {
      if (typeof req.body.navigation === 'object' && req.body.navigation !== null) {
        updateData.navigation = req.body.navigation;
      }
    }
    if (req.body && Object.prototype.hasOwnProperty.call(req.body, 'footer') && req.body.footer !== undefined) {
      if (typeof req.body.footer === 'object' && req.body.footer !== null) {
        updateData.footer = req.body.footer;
      }
    }

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestError('No valid settings fields provided');
    }

    const settings = await TenantSettings.findOneAndUpdate(
      { tenantId: req.tenant._id },
      { $set: updateData },
      { returnDocument: 'after', runValidators: true, upsert: true }
    );
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    logger.error('Error updating tenant settings:', error);
    next(error);
  }
};

exports.updateTenantTheme = async (req, res, next) => {
  try {
    if (!req.tenant) {
      throw new BadRequestError('Tenant context missing');
    }
    const updateData = pickAllowed(req.body, [
      'logo',
      'primaryColor',
      'secondaryColor',
      'icons',
      'landingPageStyle',
      'dashboardTheme',
      'darkModePreference'
    ]);
    if (req.body && typeof req.body.fonts === 'object' && !Array.isArray(req.body.fonts) && req.body.fonts !== null) {
      updateData.fonts = pickAllowed(req.body.fonts, ['heading', 'body']);
    }

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestError('No valid theme fields provided');
    }

    const theme = await TenantTheme.findOneAndUpdate(
      { tenantId: req.tenant._id },
      { $set: updateData },
      { returnDocument: 'after', runValidators: true, upsert: true }
    );
    res.status(200).json({ success: true, data: theme });
  } catch (error) {
    logger.error('Error updating tenant theme:', error);
    next(error);
  }
};

exports.configureDomain = async (req, res, next) => {
  try {
    const { domain, isCustom } = req.body || {};
    if (!req.tenant) {
      throw new BadRequestError('Tenant context missing');
    }
    if (typeof domain !== 'string' || !domain.trim()) {
      throw new BadRequestError('Domain is required');
    }

    const normalizedDomain = domain.trim().toLowerCase();
    const existing = await TenantDomain.findOne({ domain: normalizedDomain });
    if (existing && existing.tenantId.toString() !== req.tenant._id.toString()) {
      throw new BadRequestError('Domain is already in use');
    }
    if (existing) {
      throw new BadRequestError('Domain is already configured for this tenant');
    }

    const tenantDomain = await TenantDomain.create({
      tenantId: req.tenant._id,
      domain: normalizedDomain,
      isCustom: Boolean(isCustom),
      isPrimary: true,
    });

    res.status(201).json({ success: true, data: tenantDomain });
  } catch (error) {
    logger.error('Error configuring domain:', error);
    next(error);
  }
};

exports.getTenantDashboard = async (req, res, next) => {
  try {
    if (!req.tenant) {
      throw new BadRequestError('Tenant context missing');
    }
    const Student = require('../models/Student/Student');
    const Teacher = require('../models/Teacher/Teacher');
    const Course = require('../models/Course/Course');

    const stats = {
      studentCount: 0,
      teacherCount: 0,
      courseCount: 0,
    };

    try {
      stats.studentCount = await Student.countDocuments({ role: 'Student' });
      stats.teacherCount = await Teacher.countDocuments({ role: 'Teacher' });
      stats.courseCount = await Course.countDocuments({});
    } catch (err) {
      logger.warn('Failed to fetch dashboard stats, models might not have tenant plugin applied yet.', err);
    }

    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    logger.error('Error fetching tenant dashboard:', error);
    next(error);
  }
};
