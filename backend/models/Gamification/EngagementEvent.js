const mongoose = require('mongoose');

const engagementEventSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  actionType: { type: String, required: true }, 
  metadata: mongoose.Schema.Types.Mixed, 
  
  xpAwarded: { type: Number, default: 0 },
  coinsAwarded: { type: Number, default: 0 },
  
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

engagementEventSchema.index({ userId: 1, actionType: 1 });

module.exports = mongoose.models.EngagementEvent || mongoose.model('EngagementEvent', engagementEventSchema);
