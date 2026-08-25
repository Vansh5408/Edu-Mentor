const mongoose = require('mongoose');

const careerAssessmentSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  scores: {
    logicalReasoning: { type: Number, min: 0, max: 100 },
    communication: { type: Number, min: 0, max: 100 },
    creativity: { type: Number, min: 0, max: 100 },
    mathematics: { type: Number, min: 0, max: 100 },
    science: { type: Number, min: 0, max: 100 },
    technologyInterest: { type: Number, min: 0, max: 100 },
    leadership: { type: Number, min: 0, max: 100 },
    problemSolving: { type: Number, min: 0, max: 100 }
  },
  
  learningPreferences: { type: String, enum: ['visual', 'auditory', 'reading', 'kinesthetic'] },
  
  status: { type: String, enum: ['in_progress', 'completed'], default: 'completed' }
}, { timestamps: true });

module.exports = mongoose.models.CareerAssessment || mongoose.model('CareerAssessment', careerAssessmentSchema);
