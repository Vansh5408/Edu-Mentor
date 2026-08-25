const mongoose = require('mongoose');

const complianceRuleSchema = new mongoose.Schema({
  framework: { type: String, enum: ['GDPR', 'FERPA', 'COPPA', 'ISO 27001', 'SOC 2', 'Custom'], required: true },
  ruleName: { type: String, required: true },
  description: { type: String },
  evaluatorFn: { type: String }, 
  isActive: { type: Boolean, default: true },
  severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' }
}, { timestamps: true });

module.exports = mongoose.models.ComplianceRule || mongoose.model('ComplianceRule', complianceRuleSchema);
