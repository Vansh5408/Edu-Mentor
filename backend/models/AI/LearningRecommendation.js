const mongoose = require('mongoose');

const learningRecommendationSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  type: { type: String, enum: ['Revision', 'Practice', 'Prerequisite', 'NextStep'], required: true },
  message: { type: String, required: true },
  
  relatedCourse: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  relatedChapter: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter' },
  
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  
  isDismissed: { type: Boolean, default: false }
}, { timestamps: true });

learningRecommendationSchema.index({ studentRef: 1, isDismissed: 1 });

module.exports = mongoose.models.LearningRecommendation || mongoose.model('LearningRecommendation', learningRecommendationSchema);
