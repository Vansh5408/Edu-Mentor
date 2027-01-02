const mongoose = require('mongoose');

const paymentRecordSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'FinanceInvoice' }, 
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  
  paymentMethod: { type: String, enum: ['Stripe', 'PayPal', 'Razorpay', 'Bank Transfer', 'Cash', 'Other'] },
  transactionId: { type: String }, 
  
  paymentDate: { type: Date, default: Date.now },
  
  status: { type: String, enum: ['Pending', 'Success', 'Failed', 'Refunded'], default: 'Pending' },
  
  receiptUrl: String
}, { timestamps: true });

module.exports = mongoose.models.PaymentRecord || mongoose.model('PaymentRecord', paymentRecordSchema);
