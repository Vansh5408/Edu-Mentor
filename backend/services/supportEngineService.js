const SupportTicket = require('../models/support/SupportTicket');
const slaEngine = require('./slaEngineService');
const aiAssistant = require('./aiSupportAssistantService');

class SupportEngineService {
    
    async createTicket(requesterId, tenantId, subject, description, categoryOverride) {
        
        const aiAnalysis = await aiAssistant.analyzeNewTicket(null, subject, description, tenantId, requesterId);
        
        const category = categoryOverride || aiAnalysis.predictedCategory || 'Other';
        const priority = aiAnalysis.predictedPriority || 'Medium';

        
        const ticket = await SupportTicket.create({
            requesterId, tenantId, subject, description, category, priority,
            aiSuggestedCategory: aiAnalysis.predictedCategory,
            aiSuggestedPriority: aiAnalysis.predictedPriority
        });
        
        
        await slaEngine.initializeSLA(ticket._id, tenantId, priority);
        
        
        const TicketMessage = require('../models/support/TicketMessage');
        await TicketMessage.updateMany({ ticketId: null, senderId: requesterId }, { ticketId: ticket._id });

        return ticket;
    }
    
    async updateStatus(ticketId, newStatus) {
        const ticket = await SupportTicket.findById(ticketId);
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
