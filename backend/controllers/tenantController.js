const Tenant = require('../models/Tenant');
const TenantSettings = require('../models/TenantSettings');
const TenantTheme = require('../models/TenantTheme');
const TenantDomain = require('../models/TenantDomain');
const TenantSubscription = require('../models/TenantSubscription');
const logger = require('../utils/logger');
const { NotFoundError, BadRequestError } = require('../utils/AppError');




exports.createTenant = async (req, res, next) => {
  try {
    const { organizationName, displayName, slug, email, plan = 'Free Trial' } = req.body;

    const existingTenant = await Tenant.findOne({ slug });
    if (existingTenant) {
      throw new BadRequestError('Tenant with this slug already exists');
    }

    const tenant = new Tenant({
      organizationName,
      displayName,
      slug,
      email
    });

    await tenant.save();

    
    await TenantSettings.create({ tenantId: tenant._id, brandName: displayName });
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
    const settings = await TenantSettings.findOneAndUpdate(
      { tenantId: req.tenant._id },
      req.body,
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
    const theme = await TenantTheme.findOneAndUpdate(
      { tenantId: req.tenant._id },
      req.body,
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
    const { domain, isCustom } = req.body;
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

    const tenantDomain = await TenantDomain.create({
      tenantId: req.tenant._id,
      domain: normalizedDomain,
      isCustom: isCustom || false,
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
