const mongoose = require('mongoose');

const learningStreakSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  
  lastActivityDate: { type: Date },
  
  streakRecoveryAvailable: { type: Boolean, default: false } 
}, { timestamps: true });

module.exports = mongoose.models.LearningStreak || mongoose.model('LearningStreak', learningStreakSchema);
