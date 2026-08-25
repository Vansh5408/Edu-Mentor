const mongoose = require('mongoose');

const gamificationRuleSchema = new mongoose.Schema({
  actionType: { type: String, required: true, unique: true }, 
  description: { type: String, required: true },
  
  xpReward: { type: Number, default: 0 },
  pointReward: { type: Number, default: 0 },
  
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.GamificationRule || mongoose.model('GamificationRule', gamificationRuleSchema);
