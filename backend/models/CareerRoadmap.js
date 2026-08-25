const mongoose = require('mongoose');

const careerRoadmapSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  careerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  currentClass: { type: String },
  targetYear: { type: Number },
  
  milestones: [{
    title: { type: String, required: true },
    type: { type: String, enum: ['academic', 'skill', 'exam', 'project', 'certification'] },
    description: String,
    isCompleted: { type: Boolean, default: false },
    timeline: { type: String } 
  }],
  
  overallProgress: { type: Number, default: 0 }, 
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.CareerRoadmap || mongoose.model('CareerRoadmap', careerRoadmapSchema);
