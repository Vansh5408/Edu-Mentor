const mongoose = require('mongoose');

const performanceReviewSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, 
  reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, 
  
  reviewPeriod: { type: String, required: true }, 
  reviewType: { type: String, enum: ['Manager', 'Self', 'Peer', 'AI Insight'], required: true },
  
  
  scores: {
      teachingEffectiveness: { type: Number, min: 1, max: 5 },
      communication: { type: Number, min: 1, max: 5 },
      teamwork: { type: Number, min: 1, max: 5 },
      punctuality: { type: Number, min: 1, max: 5 }
  },
  
  overallScore: { type: Number, min: 1, max: 5 },
  
  feedback: String,
  improvementPlan: String,
  
  
  burnoutRiskScore: { type: Number, min: 0, max: 100 }, 
  aiRecommendations: [String],
  
  status: { type: String, enum: ['Draft', 'Submitted', 'Acknowledged'], default: 'Draft' }
}, { timestamps: true });

module.exports = mongoose.models.PerformanceReview || mongoose.model('PerformanceReview', performanceReviewSchema);
