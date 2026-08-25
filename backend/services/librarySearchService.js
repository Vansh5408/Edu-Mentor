const LibraryResource = require('../models/library/LibraryResource');

class LibrarySearchService {
    
        async searchResources(queryParams, tenantId) {
        const { q, subject, difficulty, type, page = 1, limit = 20 } = queryParams;
        
        
        const matchStage = { tenantId, isActive: true };
        
        
        if (q) {
            matchStage.$text = { $search: q };
        }
        
        
        if (subject) matchStage.subject = subject;
        if (difficulty) matchStage.difficulty = difficulty;
        if (type) matchStage.type = type;

        
        const skip = (page - 1) * limit;
        
        let query = LibraryResource.find(matchStage);
        
        
        if (q) {
            query = query.sort({ score: { $meta: 'textScore' } });
        } else {
            query = query.sort({ createdAt: -1 });
        }
        
        const results = await query.skip(skip).limit(parseInt(limit)).lean();
        const total = await LibraryResource.countDocuments(matchStage);
        
        return {
            results,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / limit)
        };
    }
}

module.exports = new LibrarySearchService();
