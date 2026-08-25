const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  category: { type: String, enum: ['Infrastructure', 'Payroll', 'Marketing', 'Operations', 'Office', 'Other'], required: true },
  description: { type: String, required: true },
  
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  dateIncurred: { type: Date, default: Date.now },
  
  receiptUrl: String,
  
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Paid'], default: 'Pending' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  
  transactionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' }
}, { timestamps: true });

module.exports = mongoose.models.Expense || mongoose.model('Expense', expenseSchema);
