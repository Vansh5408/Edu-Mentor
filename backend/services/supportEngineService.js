const SupportTicket = require('../models/support/SupportTicket');
const slaEngine = require('./slaEngineService');
const aiAssistant = require('./aiSupportAssistantService');
const logger = require('../utils/logger');

const VALID_TICKET_STATUSES = ['Created', 'Assigned', 'In Progress', 'Waiting For User', 'Escalated', 'Resolved', 'Closed'];

class SupportEngineService {

    async createTicket(requesterId, tenantId, subject, description, categoryOverride) {
        if (!tenantId) throw new Error('Tenant ID is required');
        if (typeof subject !== 'string' || !subject.trim() || typeof description !== 'string' || !description.trim()) {
            throw new Error('subject and description are required strings');
        }

        const ticket = await SupportTicket.create({
            requesterId,
            tenantId,
            subject: subject.trim(),
            description: description.trim(),
            category: categoryOverride || 'Other',
            priority: 'Medium'
        });

        try {
            const aiAnalysis = await aiAssistant.analyzeNewTicket(ticket._id, subject, description, tenantId, requesterId);
            if (aiAnalysis) {
                ticket.aiSuggestedCategory = aiAnalysis.predictedCategory;
                ticket.aiSuggestedPriority = aiAnalysis.predictedPriority;
                if (!categoryOverride && aiAnalysis.predictedCategory) {
                    ticket.category = aiAnalysis.predictedCategory;
                }
                if (aiAnalysis.predictedPriority) {
                    ticket.priority = aiAnalysis.predictedPriority;
                }
                await ticket.save();
            }
        } catch (err) {
            logger.error('AI support ticket analysis failed', err);
        }

        await slaEngine.initializeSLA(ticket._id, tenantId, ticket.priority);

        return ticket;
    }

    async updateStatus(ticketId, newStatus, tenantId) {
        if (!VALID_TICKET_STATUSES.includes(newStatus)) {
            throw new Error(`Invalid ticket status: ${newStatus}`);
        }
        const query = tenantId ? { _id: ticketId, tenantId } : { _id: ticketId };
        const ticket = await SupportTicket.findOne(query);
        if (!ticket) throw new Error('Ticket not found');

        ticket.status = newStatus;
        if (newStatus === 'Resolved' || newStatus === 'Closed') {
            ticket.resolvedAt = Date.now();
            await slaEngine.recordResolution(ticketId);
        }

        await ticket.save();
        return ticket;
    }
}

module.exports = new SupportEngineService();
