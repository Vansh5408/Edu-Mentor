const mongoose = require('mongoose');

const learningInsightSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subjectRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
  
  insightType: { 
    type: String, 
    enum: ['Improvement', 'Warning', 'Recommendation', 'Achievement'],
    required: true 
  },
  
  message: { type: String, required: true },
  actionLink: { type: String }, 
  
  isRead: { type: Boolean, default: false },
  
  generatedBy: { type: String, enum: ['Rules Engine', 'AI Model'], default: 'Rules Engine' }
}, { timestamps: true });

learningInsightSchema.index({ studentRef: 1, createdAt: -1 });

module.exports = mongoose.models.LearningInsight || mongoose.model('LearningInsight', learningInsightSchema);
