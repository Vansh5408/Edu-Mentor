const mongoose = require('mongoose');

const studentGamificationProfileSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  
  totalXP: { type: Number, default: 0 },
  rewardPoints: { type: Number, default: 0 },
  
  currentLevel: { type: Number, default: 1 },
  
  streaks: {
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastLoginDate: { type: Date }
  }
}, { timestamps: true });

studentGamificationProfileSchema.index({ totalXP: -1 }); 
studentGamificationProfileSchema.index({ 'streaks.currentStreak': -1 });

module.exports = mongoose.models.StudentGamificationProfile || mongoose.model('StudentGamificationProfile', studentGamificationProfileSchema);
