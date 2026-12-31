const Organization = require('../models/iam/Organization');
const Role = require('../models/iam/Role');
const Permission = require('../models/iam/Permission');
const AccessPolicy = require('../models/iam/AccessPolicy');
const AuditAccessLog = require('../models/iam/AuditAccessLog');
const ApiError = require('../utils/ApiError');

exports.createOrganization = async (req, res, next) => {
  try {
    const { name, domain, settings } = req.body || {};
    if (!name || typeof name !== 'string') {
      return next(new ApiError(400, 'Organization name is required'));
    }
    const payload = { name: name.trim() };
    if (domain && typeof domain === 'string') payload.domain = domain.trim().toLowerCase();
    if (settings && typeof settings === 'object') {
      payload.settings = {
        requireSSO: Boolean(settings.requireSSO),
        maxCampuses: Number.isFinite(Number(settings.maxCampuses)) ? Number(settings.maxCampuses) : 1
      };
    }

    const org = await Organization.create(payload);
    return res.status(201).json({ success: true, data: org });
  } catch (error) {
    return next(error);
  }
};

exports.getOrganizations = async (_req, res, next) => {
  try {
    const orgs = await Organization.find().lean();
    return res.status(200).json({ success: true, data: orgs });
  } catch (error) {
    return next(error);
  }
};

exports.createRole = async (req, res, next) => {
  try {
    if (!req.tenant || !req.tenant._id) {
      return next(new ApiError(403, 'Organization scope missing'));
    }
    const { name, description, permissions } = req.body || {};
    if (!name || typeof name !== 'string') {
      return next(new ApiError(400, 'Role name is required'));
    }
    const role = await Role.create({
      name: name.trim(),
      description: typeof description === 'string' ? description.trim() : undefined,
      permissions: Array.isArray(permissions) ? permissions : [],
      organizationId: req.tenant._id
    });
    return res.status(201).json({ success: true, data: role });
  } catch (error) {
    return next(error);
  }
};

exports.getRoles = async (req, res, next) => {
  try {
    if (!req.tenant || !req.tenant._id) {
      return next(new ApiError(403, 'Organization scope missing'));
    }
    const roles = await Role.find({
      $or: [{ organizationId: req.tenant._id }, { organizationId: null }]
    }).populate('permissions');
    return res.status(200).json({ success: true, data: roles });
  } catch (error) {
    return next(error);
  }
};

exports.createPermission = async (req, res, next) => {
  try {
    const { resource, action, description } = req.body || {};
    if (!resource || !action) {
      return next(new ApiError(400, 'Resource and action are required'));
    }
    const perm = await Permission.create({
      resource: String(resource).trim(),
      action: String(action).trim(),
      description: typeof description === 'string' ? description.trim() : undefined
    });
    return res.status(201).json({ success: true, data: perm });
  } catch (error) {
    return next(error);
  }
};

exports.getPermissions = async (_req, res, next) => {
  try {
    const perms = await Permission.find().lean();
    return res.status(200).json({ success: true, data: perms });
  } catch (error) {
    return next(error);
  }
};

exports.createAccessPolicy = async (req, res, next) => {
  try {
    if (!req.tenant || !req.tenant._id) {
      return next(new ApiError(403, 'Organization scope missing'));
    }
    const { name, description, timeRestrictions, ipRestrictions, isActive } = req.body || {};
    if (!name || typeof name !== 'string') {
      return next(new ApiError(400, 'Policy name is required'));
    }
    const policy = await AccessPolicy.create({
      organizationId: req.tenant._id,
      name: name.trim(),
      description: typeof description === 'string' ? description.trim() : undefined,
      timeRestrictions,
      ipRestrictions,
      isActive: isActive !== undefined ? Boolean(isActive) : true
    });
    return res.status(201).json({ success: true, data: policy });
  } catch (error) {
    return next(error);
  }
};

exports.getAuditLogs = async (req, res, next) => {
  try {
    if (!req.tenant || !req.tenant._id) {
      return next(new ApiError(403, 'Organization scope missing'));
    }
    const logs = await AuditAccessLog.find({ organizationId: req.tenant._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.status(200).json({ success: true, data: logs });
  } catch (error) {
    return next(error);
  }
};
