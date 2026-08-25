const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  title: { type: String, required: true },
  description: { type: String, required: true },
  type: { type: String, enum: ['Course Completion', 'Quiz Master', 'Fast Learner', 'Perfect Score', 'Custom'], required: true },
  
  icon: { type: String },
  points: { type: Number, default: 0 },
  
  earnedAt: { type: Date, default: Date.now }
});

achievementSchema.index({ studentRef: 1, earnedAt: -1 });

module.exports = mongoose.models.Achievement || mongoose.model('Achievement', achievementSchema);
