const CustomerHealthScore = require('../models/support/CustomerHealthScore');
const SupportTicket = require('../models/support/SupportTicket');
const CustomerFeedback = require('../models/support/CustomerFeedback');
const Tenant = require('../models/Tenant'); 

class CustomerSuccessService {
    
        async calculateHealthScore(tenantId) {
        
        const openCriticalTickets = await SupportTicket.countDocuments({ tenantId, status: { $ne: 'Closed' }, priority: 'Critical' });
        const recentFeedback = await CustomerFeedback.find({ tenantId }).sort({ createdAt: -1 }).limit(10);
        
        let avgCsat = 5;
        if (recentFeedback.length > 0) {
            avgCsat = recentFeedback.reduce((acc, curr) => acc + curr.rating, 0) / recentFeedback.length;
        }

        
        
        let score = 100;
        
        
        score -= (openCriticalTickets * 10);
        
        
        if (avgCsat < 4) score -= 15;
        if (avgCsat < 3) score -= 30;
        
        score = Math.max(0, Math.min(100, score)); 
        
        let recommendations = [];
        if (score < 60) recommendations.push("High risk of churn. Schedule immediate check-in.");
        if (openCriticalTickets > 2) recommendations.push("Engineering escalation required due to multiple critical issues.");
        if (score > 90) recommendations.push("Healthy account. Ideal candidate for upselling new modules.");

        const record = await CustomerHealthScore.findOneAndUpdate(
            { tenantId },
            { 
                healthScore: score,
                openCriticalTickets,
                averageCSAT: avgCsat,
                aiRecommendations: recommendations,
                lastCalculated: Date.now()
            },
            { upsert: true, new: true }
        );

        return record;
    }
}

module.exports = new CustomerSuccessService();
