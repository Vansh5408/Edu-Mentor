const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  badgeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Badge', required: true },
  
  unlockedAt: { type: Date, default: Date.now },
  isNewlyEarned: { type: Boolean, default: true } 
}, { timestamps: true });

achievementSchema.index({ userId: 1, badgeId: 1 }, { unique: true });

module.exports = mongoose.models.Achievement || mongoose.model('Achievement', achievementSchema);
