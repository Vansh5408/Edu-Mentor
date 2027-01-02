const mongoose = require('mongoose');
const SupportTicket = require('../models/support/SupportTicket');
const TicketMessage = require('../models/support/TicketMessage');
const KnowledgeArticle = require('../models/support/KnowledgeArticle');
const Student = require('../models/Student/Student');
const Teacher = require('../models/Teacher/Teacher');
const Admin = require('../models/Admin/Admin');
const Parent = require('../models/Parent/Parent');
const supportEngine = require('../services/supportEngineService');
const customerSuccess = require('../services/customerSuccessService');
const slaEngine = require('../services/slaEngineService');

const isSupportStaff = (role) => {
    const r = (role || '').toLowerCase();
    return r === 'admin' || r === 'super admin' || r === 'teacher' || r === 'support' || r === 'institute owner';
};

const requireTenantId = (req, res) => {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
        res.status(403).json({ success: false, message: 'Tenant context is required' });
        return null;
    }
    return tenantId;
};

const findUserById = async (id) => {
    if (!id || !mongoose.Types.ObjectId.isValid(id)) return id;
    const [student, teacher, admin, parent] = await Promise.all([
        Student.findById(id).select('fullName name email profileImage role').lean(),
        Teacher.findById(id).select('fullName name email profileImage role').lean(),
        Admin.findById(id).select('fullName name email profileImage role').lean(),
        Parent.findById(id).select('fullName name email profileImage role').lean()
    ]);
    return student || teacher || admin || parent || id;
};

exports.createTicket = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const { subject, description, category } = req.body || {};
        if (typeof subject !== 'string' || !subject.trim() || typeof description !== 'string' || !description.trim()) {
            return res.status(400).json({ success: false, message: 'subject and description are required strings' });
        }
        const ticket = await supportEngine.createTicket(req.user._id, tenantId, subject.trim(), description.trim(), category);
        res.status(201).json({ success: true, data: ticket });
    } catch (error) { next(error); }
};

exports.getTickets = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const query = { tenantId };
        if (!isSupportStaff(req.user?.role)) {
            query.requesterId = req.user._id;
        }

        const tickets = await SupportTicket.find(query).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: tickets });
    } catch (error) { next(error); }
};

exports.getTicketDetails = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid ticket ID' });
        }

        const ticket = await SupportTicket.findOne({ _id: req.params.id, tenantId }).lean();
        if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });

        const staff = isSupportStaff(req.user?.role);
        if (!staff && String(ticket.requesterId) !== String(req.user._id)) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        ticket.requesterId = await findUserById(ticket.requesterId);

        const messageQuery = { ticketId: ticket._id };
        if (!staff) {
            messageQuery.isInternalNote = { $ne: true };
        }
        const messages = await TicketMessage.find(messageQuery).sort({ createdAt: 1 });

        res.status(200).json({ success: true, data: { ticket, messages } });
    } catch (error) { next(error); }
};

exports.updateStatus = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid ticket ID' });
        }

        const { status } = req.body || {};
        const existing = await SupportTicket.findOne({ _id: req.params.id, tenantId });
        if (!existing) return res.status(404).json({ success: false, message: 'Ticket not found' });

        const staff = isSupportStaff(req.user?.role);
        const isOwnerClosing = String(existing.requesterId) === String(req.user._id) && status === 'Closed';
        if (!staff && !isOwnerClosing) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const ticket = await supportEngine.updateStatus(req.params.id, status, tenantId);
        res.status(200).json({ success: true, data: ticket });
    } catch (error) { next(error); }
};

exports.replyTicket = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const { ticketId, message, isInternalNote } = req.body || {};
        if (!ticketId || !mongoose.Types.ObjectId.isValid(ticketId)) {
            return res.status(400).json({ success: false, message: 'Valid ticketId is required' });
        }
        if (typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({ success: false, message: 'message must be a non-empty string' });
        }

        const ticket = await SupportTicket.findOne({ _id: ticketId, tenantId });
        if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });

        const staff = isSupportStaff(req.user?.role);
        if (!staff && String(ticket.requesterId) !== String(req.user._id)) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const msg = await TicketMessage.create({
            ticketId,
            senderId: req.user._id,
            message: message.trim(),
            isInternalNote: staff ? Boolean(isInternalNote) : false
        });

        if (staff) {
            await slaEngine.recordResponse(ticketId);
        }

        res.status(201).json({ success: true, data: msg });
    } catch (error) { next(error); }
};



exports.getHealthScore = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const health = await customerSuccess.calculateHealthScore(tenantId);
        res.status(200).json({ success: true, data: health });
    } catch (error) { next(error); }
};



exports.getKnowledgeArticles = async (req, res, next) => {
    try {
        const articles = await KnowledgeArticle.find({
            $or: [{ tenantId: req.tenant?._id || null }, { tenantId: null }],
            isPublished: true
        });
        res.status(200).json({ success: true, data: articles });
    } catch (error) { next(error); }
};
