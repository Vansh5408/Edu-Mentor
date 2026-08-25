const mongoose = require('mongoose');

const rewardTransactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rewardId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reward', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  coinsSpent: { type: Number, required: true },
  
  status: { type: String, enum: ['Pending', 'Completed', 'Failed'], default: 'Completed' },
  redemptionDate: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.models.RewardTransaction || mongoose.model('RewardTransaction', rewardTransactionSchema);
