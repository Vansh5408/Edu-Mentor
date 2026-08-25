const mongoose = require('mongoose');

const teacherFeedbackSchema = new mongoose.Schema({
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  evaluationId: { type: mongoose.Schema.Types.ObjectId, ref: 'EvaluationResult', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  aiDraftedContent: { type: String, required: true }, 
  finalContent: { type: String }, 
  
  tone: { type: String, enum: ['Encouraging', 'Constructive', 'Direct'], default: 'Encouraging' },
  
  isApproved: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.models.TeacherFeedback || mongoose.model('TeacherFeedback', teacherFeedbackSchema);
