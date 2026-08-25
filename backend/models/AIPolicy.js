const mongoose = require('mongoose');

const aiPolicySchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['Usage Limit', 'Data Usage', 'Model Access', 'Feature Availability', 'Content Safety'], required: true },
  description: { type: String },
  rules: { type: mongoose.Schema.Types.Mixed }, 
  targetScope: { type: String, enum: ['Global', 'Organization', 'Role', 'User'], default: 'Global' },
  targetId: { type: String }, 
  enforcementAction: { type: String, enum: ['Audit', 'Block', 'Warn'], default: 'Audit' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.AIPolicy || mongoose.model('AIPolicy', aiPolicySchema);
