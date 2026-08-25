const SupportTicket = require('../models/support/SupportTicket');
const TicketMessage = require('../models/support/TicketMessage');
const KnowledgeArticle = require('../models/support/KnowledgeArticle');
const CustomerFeedback = require('../models/support/CustomerFeedback');
const supportEngine = require('../services/supportEngineService');
const customerSuccess = require('../services/customerSuccessService');
const slaEngine = require('../services/slaEngineService');



exports.createTicket = async (req, res, next) => {
    try {
        const { subject, description, category } = req.body;
        const ticket = await supportEngine.createTicket(req.user._id, req.tenant?._id, subject, description, category);
        res.status(201).json({ success: true, data: ticket });
    } catch (error) { next(error); }
};

exports.getTickets = async (req, res, next) => {
    try {
        
        let query = { tenantId: req.tenant?._id };
        if (req.user.role === 'Student' || req.user.role === 'Parent') {
            query.requesterId = req.user._id;
        }

        const tickets = await SupportTicket.find(query).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: tickets });
    } catch (error) { next(error); }
};

exports.getTicketDetails = async (req, res, next) => {
    try {
        const ticket = await SupportTicket.findById(req.params.id).populate('requesterId', 'firstName lastName email');
        if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
        
        const messages = await TicketMessage.find({ ticketId: req.params.id }).sort({ createdAt: 1 });
        
        res.status(200).json({ success: true, data: { ticket, messages } });
    } catch (error) { next(error); }
};

exports.updateStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const ticket = await supportEngine.updateStatus(req.params.id, status);
        res.status(200).json({ success: true, data: ticket });
    } catch (error) { next(error); }
};

exports.replyTicket = async (req, res, next) => {
    try {
        const { ticketId, message, isInternalNote } = req.body;
        
        const msg = await TicketMessage.create({
            ticketId,
            senderId: req.user._id,
            message,
            isInternalNote: isInternalNote || false
        });
        
        
        if (req.user.role === 'Admin' || req.user.role === 'Teacher') {
            await slaEngine.recordResponse(ticketId);
        }

        res.status(201).json({ success: true, data: msg });
    } catch (error) { next(error); }
};



exports.getHealthScore = async (req, res, next) => {
    try {
        const health = await customerSuccess.calculateHealthScore(req.tenant?._id);
        res.status(200).json({ success: true, data: health });
    } catch (error) { next(error); }
};



exports.getKnowledgeArticles = async (req, res, next) => {
    try {
        const articles = await KnowledgeArticle.find({ 
            $or: [{ tenantId: req.tenant?._id }, { tenantId: null }],
            isPublished: true
        });
        res.status(200).json({ success: true, data: articles });
    } catch (error) { next(error); }
};
