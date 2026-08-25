const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  title: { type: String, required: true },
  description: { type: String },
  
  type: { type: String, enum: ['Daily', 'Weekly', 'Monthly'], required: true },
  
  targetAction: { type: String, required: true }, 
  targetCount: { type: Number, default: 1 },
  
  xpReward: { type: Number, default: 0 },
  pointReward: { type: Number, default: 0 },
  
  startDate: { type: Date },
  endDate: { type: Date },
  
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.Challenge || mongoose.model('Challenge', challengeSchema);
