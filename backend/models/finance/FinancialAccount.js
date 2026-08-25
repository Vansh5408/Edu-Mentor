const mongoose = require('mongoose');

const financialAccountSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  
  name: { type: String, required: true }, 
  type: { type: String, enum: ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'], required: true },
  
  description: String,
  
  
  parentAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'FinancialAccount' },
  
  balance: { type: Number, default: 0 }, 
  currency: { type: String, default: 'USD' },
  
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.FinancialAccount || mongoose.model('FinancialAccount', financialAccountSchema);
