const KnowledgeRelation = require('../models/KnowledgeRelation');
const KnowledgeNode = require('../models/KnowledgeNode');

class RecommendationEngine {
    async getRecommendations(currentNodeId) {
    
    const relations = await KnowledgeRelation.find({
        sourceNodeId: currentNodeId,
        relationType: { $in: ['RELATED_TO', 'NEXT_BEST', 'REQUIRES'] }
    }).sort({ weight: -1 }).limit(5).populate('targetNodeId');

    return relations.map(r => r.targetNodeId).filter(n => n !== null);
  }
}

module.exports = new RecommendationEngine();
