const LibraryResource = require('../models/library/LibraryResource');
const ResourceBookmark = require('../models/library/ResourceBookmark');

class LibraryRecommendationService {
    
        async getRecommendations(userId, tenantId) {
        
        const recentBookmarks = await ResourceBookmark.find({ userId })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('resourceId');
            
        const preferredSubjects = [...new Set(recentBookmarks
            .filter(b => b.resourceId && b.resourceId.subject)
            .map(b => b.resourceId.subject)
        )];

        
        let matchStage = { tenantId, isActive: true };
        
        if (preferredSubjects.length > 0) {
            matchStage.subject = { $in: preferredSubjects };
        }
        
        const recommendations = await LibraryResource.find(matchStage)
            .sort({ averageRating: -1, viewCount: -1 }) 
            .limit(10)
            .lean();

        
        if (recommendations.length < 5) {
            const genericTop = await LibraryResource.find({ tenantId, isActive: true })
                .sort({ viewCount: -1 })
                .limit(10 - recommendations.length)
                .lean();
            recommendations.push(...genericTop);
        }

        
        const uniqueRecs = Array.from(new Set(recommendations.map(r => r._id.toString())))
            .map(id => recommendations.find(r => r._id.toString() === id));

        return uniqueRecs;
    }
}

module.exports = new LibraryRecommendationService();
