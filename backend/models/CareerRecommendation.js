const mongoose = require('mongoose');

const careerRecommendationSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'CareerAssessment' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  recommendations: [{
    careerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Career' },
    matchPercentage: { type: Number, min: 0, max: 100 },
    rationale: String 
  }],
  
  generatedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['active', 'archived'], default: 'active' }
}, { timestamps: true });

module.exports = mongoose.models.CareerRecommendation || mongoose.model('CareerRecommendation', careerRecommendationSchema);
