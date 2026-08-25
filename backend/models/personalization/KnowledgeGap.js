const mongoose = require('mongoose');

const knowledgeGapSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  subject: { type: String, required: true },
  topic: { type: String, required: true },
  
  confidenceScore: { type: Number, min: 0, max: 100 }, 
  
  identifiedFrom: { type: String, enum: ['Quiz Failures', 'Assignment Scores', 'Time Spent', 'Manual'] },
  sourceId: { type: mongoose.Schema.Types.ObjectId }, 
  
  status: { type: String, enum: ['Identified', 'Intervention Suggested', 'Resolved'], default: 'Identified' },
  
  resolutionDate: Date
}, { timestamps: true });

module.exports = mongoose.models.KnowledgeGap || mongoose.model('KnowledgeGap', knowledgeGapSchema);
