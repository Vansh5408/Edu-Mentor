const mongoose = require('mongoose');

const rewardSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  title: { type: String, required: true },
  description: String,
  imageUrl: String,
  
  costCoins: { type: Number, required: true },
  
  type: { type: String, enum: ['VirtualItem', 'PremiumAccess', 'Certificate', 'PhysicalMerch'] },
  
  isActive: { type: Boolean, default: true },
  stockAvailable: { type: Number, default: -1 } 
}, { timestamps: true });

module.exports = mongoose.models.Reward || mongoose.model('Reward', rewardSchema);
