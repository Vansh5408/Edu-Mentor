const mongoose = require('mongoose');

const interviewSessionSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  careerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Career' }, 
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  type: { type: String, enum: ['Technical', 'HR', 'Mixed'], default: 'Mixed' },
  
  questions: [{
    questionText: String,
    category: String, 
    studentAnswer: String,
    aiFeedback: String,
    score: { type: Number, min: 0, max: 10 }
  }],
  
  overallScore: Number,
  strengths: [String],
  weaknesses: [String],
  
  status: { type: String, enum: ['in_progress', 'completed'], default: 'completed' },
  completedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.models.InterviewSession || mongoose.model('InterviewSession', interviewSessionSchema);
