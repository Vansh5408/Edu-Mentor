const mongoose = require('mongoose');

const studentLearningProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  
  globalDifficultyModifier: { type: Number, default: 1.0 }, 
  
  
  skillProficiency: [{
    subject: String,
    topic: String,
    masteryScore: { type: Number, min: 0, max: 100 }, 
    lastAssessed: Date
  }],
  
  learningSpeed: { type: String, enum: ['Fast', 'Average', 'Needs Time'], default: 'Average' },
  preferredLearningStyle: { type: String, enum: ['Visual', 'Auditory', 'Reading', 'Kinesthetic'], default: 'Visual' },
  
  
  examGoals: [String],
  careerInterests: [String],
  
  lastUpdatedByAI: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.models.StudentLearningProfile || mongoose.model('StudentLearningProfile', studentLearningProfileSchema);
