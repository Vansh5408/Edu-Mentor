const mongoose = require('mongoose');

const evaluationResultSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignmentId: { type: mongoose.Schema.Types.ObjectId, required: true }, 
  rubricId: { type: mongoose.Schema.Types.ObjectId, ref: 'AssessmentRubric' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  
  aiSuggestedScore: { type: Number, required: true },
  aiExplanation: String, 
  
  criteriaScores: [{
      criteriaName: String,
      score: Number,
      aiFeedback: String
  }],
  
  
  finalScore: { type: Number },
  teacherFeedback: String,
  
  status: { type: String, enum: ['Pending Teacher Approval', 'Approved', 'Rejected'], default: 'Pending Teacher Approval' },
  
  evaluatedAt: { type: Date, default: Date.now },
  approvedAt: Date,
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } 
}, { timestamps: true });

module.exports = mongoose.models.EvaluationResult || mongoose.model('EvaluationResult', evaluationResultSchema);
