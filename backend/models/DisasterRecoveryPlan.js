const mongoose = require('mongoose');

const disasterRecoveryPlanSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  name: { type: String, required: true },
  description: String,
  
  targetRTO_Minutes: Number, 
  targetRPO_Minutes: Number, 
  
  steps: [{
    order: Number,
    action: String,
    assignedRole: String
  }],
  
  lastTestedAt: Date,
  lastTestStatus: { type: String, enum: ['Pass', 'Fail', 'Partial'] }
}, { timestamps: true });

module.exports = mongoose.models.DisasterRecoveryPlan || mongoose.model('DisasterRecoveryPlan', disasterRecoveryPlanSchema);
