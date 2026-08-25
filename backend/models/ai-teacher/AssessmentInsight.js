const mongoose = require('mongoose');

const assessmentInsightSchema = new mongoose.Schema({
  assignmentId: { type: mongoose.Schema.Types.ObjectId, required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  averageScore: Number,
  totalSubmissions: Number,
  
  commonErrors: [String],
  classStrengths: [String],
  
  aiRecommendations: [String], 
  
  generatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.models.AssessmentInsight || mongoose.model('AssessmentInsight', assessmentInsightSchema);
