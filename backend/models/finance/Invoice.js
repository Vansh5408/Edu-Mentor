const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  
  invoiceNumber: { type: String, required: true, unique: true },
  
  type: { type: String, enum: ['Course Fee', 'Subscription', 'Service', 'Other'], required: true },
  
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  
  items: [{
      description: String,
      quantity: Number,
      unitPrice: Number,
      total: Number
  }],
  
  subTotal: { type: Number, required: true },
  taxAmount: { type: Number, default: 0 },
  discountAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  
  amountPaid: { type: Number, default: 0 },
  
  status: { type: String, enum: ['Draft', 'Sent', 'Partial', 'Paid', 'Overdue', 'Cancelled'], default: 'Draft' },
  
  notes: String
}, { timestamps: true });

invoiceSchema.index({ organizationId: 1, status: 1 });
invoiceSchema.index({ customerId: 1 });

module.exports = mongoose.models.FinanceInvoice || mongoose.model('FinanceInvoice', invoiceSchema);
