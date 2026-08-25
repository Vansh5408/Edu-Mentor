const mongoose = require('mongoose');

const userXPSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  
  totalXP: { type: Number, default: 0 },
  
  
  level: { type: Number, default: 1 },
  
  
  coins: { type: Number, default: 0 },
  
  
  dailyXPEarned: { type: Number, default: 0 },
  lastXPAwardDate: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.models.UserXP || mongoose.model('UserXP', userXPSchema);
