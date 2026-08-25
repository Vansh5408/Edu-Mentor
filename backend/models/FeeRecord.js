const mongoose = require('mongoose');

const feeRecordSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  academicSession: { type: String, required: true },
  
  totalFee: { type: Number, required: true },
  scholarshipOrDiscount: { type: Number, default: 0 },
  fineAmount: { type: Number, default: 0 },
  
  installments: [{
    title: String, 
    amount: Number,
    dueDate: Date,
    status: { type: String, enum: ['Pending', 'Paid', 'Overdue'], default: 'Pending' },
    paidOn: Date,
    receiptNumber: String
  }],
  
  
  linkedTransactions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Payment' }]
}, { timestamps: true });

module.exports = mongoose.models.FeeRecord || mongoose.model('FeeRecord', feeRecordSchema);
