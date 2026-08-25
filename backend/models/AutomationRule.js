const mongoose = require('mongoose');

const automationRuleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  entityType: { type: String, required: true }, 
  conditions: {
    operator: { type: String, enum: ['AND', 'OR'], default: 'AND' },
    rules: [{
      field: { type: String, required: true },
      operator: { type: String, required: true }, 
      value: { type: mongoose.Schema.Types.Mixed, required: true }
    }]
  },
  action: {
    type: { type: String, required: true }, 
    payload: { type: mongoose.Schema.Types.Mixed }
  },
  isActive: { type: Boolean, default: true },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' }
}, { timestamps: true });

module.exports = mongoose.models.AutomationRule || mongoose.model('AutomationRule', automationRuleSchema);
