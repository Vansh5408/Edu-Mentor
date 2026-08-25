const Recommendation = require('../models/personalization/Recommendation');
const KnowledgeGap = require('../models/personalization/KnowledgeGap');
const LibraryResource = require('../models/library/LibraryResource'); 
const LearningPath = require('../models/personalization/LearningPath');

class AIRecommendationService {
    
        async generateInterventions(userId, tenantId) {
        const gaps = await KnowledgeGap.find({ userId, status: 'Identified' });
        
        for (const gap of gaps) {
            
            const remedialResources = await LibraryResource.find({ 
                tenantId: { $in: [tenantId, null] },
                subject: gap.subject,
                
            }).limit(1);
            
            if (remedialResources.length > 0) {
                const resource = remedialResources[0];
                
                await Recommendation.create({
                    userId, tenantId,
                    itemType: 'LibraryResource',
                    itemId: resource._id,
                    explanation: `Recommended because you recently struggled with ${gap.topic} in ${gap.subject}.`,
                    confidenceScore: 85
                });
                
                gap.status = 'Intervention Suggested';
                await gap.save();
            }
        }
    }
    
        async generateRevisionPath(userId, tenantId, examName) {
        
        const gaps = await KnowledgeGap.find({ userId, status: { $ne: 'Resolved' } }).limit(5);
        
        if (gaps.length === 0) return null; 
        
        
        const sequence = gaps.map((gap, index) => ({
            stepOrder: index + 1,
            itemType: 'Course', 
            itemId: gap._id, 
            recommendedDifficulty: 'Easy' 
        }));
        
        const path = await LearningPath.create({
            userId, tenantId,
            title: `Smart Revision for ${examName}`,
            description: `AI-generated study plan targeting your 5 weakest concepts.`,
            type: 'Revision Plan',
            sequence
        });
        
        return path;
    }
}

module.exports = new AIRecommendationService();
