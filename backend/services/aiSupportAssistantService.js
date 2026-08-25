const TicketMessage = require('../models/support/TicketMessage');

class AISupportAssistantService {
    
        async analyzeNewTicket(ticketId, subject, description, tenantId, requesterId) {
        
        await new Promise(resolve => setTimeout(resolve, 1500));

        
        const text = (subject + " " + description).toLowerCase();
        
        let predictedCategory = 'Other';
        let predictedPriority = 'Medium';
        let draftResponse = "Thank you for reaching out to EduMentor Support. We are looking into your issue and will get back to you shortly.";

        if (text.includes('payment') || text.includes('billing') || text.includes('credit card')) {
            predictedCategory = 'Payment';
            predictedPriority = 'High';
            draftResponse = "We understand you have a question regarding billing/payments. Can you please confirm the last 4 digits of the card used so we can investigate this securely?";
        } else if (text.includes('password') || text.includes('login') || text.includes('access')) {
            predictedCategory = 'Account';
            predictedPriority = 'High';
            draftResponse = "It looks like you are having trouble accessing your account. Have you tried using the 'Forgot Password' link on the login page?";
        } else if (text.includes('bug') || text.includes('error') || text.includes('crash')) {
            predictedCategory = 'Bug Report';
            predictedPriority = 'Critical';
            draftResponse = "We apologize that you're encountering an error. Our engineering team has been notified. Could you let us know what browser and device you are using?";
        }

        
        await TicketMessage.create({
            ticketId,
            senderId: requesterId, 
            message: `[AI DRAFT RESPONSE] \n\n${draftResponse}`,
            isInternalNote: true, 
            aiDrafted: true
        });

        return { predictedCategory, predictedPriority };
    }
}

module.exports = new AISupportAssistantService();
