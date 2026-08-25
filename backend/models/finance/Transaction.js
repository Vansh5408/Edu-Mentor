const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  
  date: { type: Date, default: Date.now, required: true },
  description: { type: String, required: true },
  
  referenceId: { type: mongoose.Schema.Types.ObjectId }, 
  referenceType: { type: String, enum: ['Invoice', 'PaymentRecord', 'Expense', 'Manual'] },
  
  
  debitAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'FinancialAccount', required: true },
  creditAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'FinancialAccount', required: true },
  
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'USD' },
  
  status: { type: String, enum: ['Pending', 'Completed', 'Failed', 'Reversed'], default: 'Completed' },
  
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } 
}, { timestamps: true });

transactionSchema.index({ organizationId: 1, date: -1 });

module.exports = mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);
