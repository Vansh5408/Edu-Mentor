const Organization = require('../models/iam/Organization');
const Role = require('../models/iam/Role');
const Permission = require('../models/iam/Permission');
const AccessPolicy = require('../models/iam/AccessPolicy');
const UserInvitation = require('../models/iam/UserInvitation');
const AuditAccessLog = require('../models/iam/AuditAccessLog');


exports.createOrganization = async (req, res, next) => {
    try {
        const org = await Organization.create(req.body);
        res.status(201).json({ success: true, data: org });
    } catch (error) { next(error); }
};

exports.getOrganizations = async (req, res, next) => {
    try {
        const orgs = await Organization.find();
        res.status(200).json({ success: true, data: orgs });
    } catch (error) { next(error); }
};


exports.createRole = async (req, res, next) => {
    try {
        const role = await Role.create({ ...req.body, organizationId: req.tenant?._id });
        res.status(201).json({ success: true, data: role });
    } catch (error) { next(error); }
};

exports.getRoles = async (req, res, next) => {
    try {
        const roles = await Role.find({ 
            $or: [{ organizationId: req.tenant?._id }, { organizationId: null }]
        }).populate('permissions');
        res.status(200).json({ success: true, data: roles });
    } catch (error) { next(error); }
};

exports.createPermission = async (req, res, next) => {
    try {
        const perm = await Permission.create(req.body);
        res.status(201).json({ success: true, data: perm });
    } catch (error) { next(error); }
};

exports.getPermissions = async (req, res, next) => {
    try {
        const perms = await Permission.find();
        res.status(200).json({ success: true, data: perms });
    } catch (error) { next(error); }
};


exports.createAccessPolicy = async (req, res, next) => {
    try {
        const policy = await AccessPolicy.create({ ...req.body, organizationId: req.tenant?._id });
        res.status(201).json({ success: true, data: policy });
    } catch (error) { next(error); }
};

exports.getAuditLogs = async (req, res, next) => {
    try {
        const logs = await AuditAccessLog.find({ organizationId: req.tenant?._id })
            .populate('userId', 'firstName lastName email')
            .sort({ createdAt: -1 })
            .limit(100);
        res.status(200).json({ success: true, data: logs });
    } catch (error) { next(error); }
};
