const mongoose = require('mongoose');

const knowledgeRelationSchema = new mongoose.Schema({
  sourceNodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'KnowledgeNode', required: true },
  targetNodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'KnowledgeNode', required: true },
  relationType: { type: String, enum: ['PREREQUISITE_FOR', 'PART_OF', 'RELATED_TO', 'TEACHES', 'REQUIRES', 'NEXT_BEST'], required: true },
  weight: { type: Number, default: 1.0 }, 
  metadata: { type: mongoose.Schema.Types.Mixed } 
}, { timestamps: true });

knowledgeRelationSchema.index({ sourceNodeId: 1, targetNodeId: 1, relationType: 1 }, { unique: true });

module.exports = mongoose.models.KnowledgeRelation || mongoose.model('KnowledgeRelation', knowledgeRelationSchema);
