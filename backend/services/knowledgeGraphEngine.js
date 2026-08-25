const KnowledgeNode = require('../models/KnowledgeNode');
const KnowledgeRelation = require('../models/KnowledgeRelation');

class KnowledgeGraphEngine {
  
  async getTopicMap(nodeId, maxDepth = 2) {
    
    
    const nodes = await KnowledgeNode.aggregate([
      { $match: { _id: nodeId } },
      {
        $graphLookup: {
          from: 'knowledgerelations',
          startWith: '$_id',
          connectFromField: 'targetNodeId',
          connectToField: 'sourceNodeId',
          as: 'outgoingEdges',
          maxDepth: maxDepth
        }
      }
    ]);
    
    return nodes[0] || null;
  }

  async createRelationship(sourceNodeId, targetNodeId, relationType, weight = 1.0) {
    const relation = new KnowledgeRelation({
      sourceNodeId,
      targetNodeId,
      relationType,
      weight
    });
    await relation.save();
    return relation;
  }
}

module.exports = new KnowledgeGraphEngine();
