const mongoose = require('mongoose');

const learningPathSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  title: { type: String, required: true },
  description: String,
  
  type: { type: String, enum: ['Course Sequence', 'Revision Plan', 'Exam Prep'], required: true },
  
  sequence: [{
    stepOrder: Number,
    itemType: { type: String, enum: ['Course', 'Lesson', 'Quiz', 'LibraryResource'] },
    itemId: { type: mongoose.Schema.Types.ObjectId, required: true },
    isCompleted: { type: Boolean, default: false },
    recommendedDifficulty: { type: String, enum: ['Easy', 'Medium', 'Hard', 'Expert'] }
  }],
  
  generatedByAI: { type: Boolean, default: true },
  targetCompletionDate: Date,
  
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.LearningPath || mongoose.model('LearningPath', learningPathSchema);
