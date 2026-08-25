const mongoose = require('mongoose');

const aiEvaluationSchema = new mongoose.Schema({
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIRequest', required: true },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIService' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  
  rating: { type: Number, min: 1, max: 5 }, 
  accuracyScore: { type: Number, min: 0, max: 100 }, 
  safetyScore: { type: Number, min: 0, max: 100 },
  
  feedbackText: { type: String }, 
  flags: [{ type: String, enum: ['Inaccurate', 'Inappropriate', 'Too Long', 'Off Topic', 'Hallucination'] }],
  
  evaluatedBy: { type: String, enum: ['User', 'Teacher', 'Admin', 'Automated'], default: 'User' }
}, { timestamps: true });

module.exports = mongoose.models.AIEvaluation || mongoose.model('AIEvaluation', aiEvaluationSchema);
