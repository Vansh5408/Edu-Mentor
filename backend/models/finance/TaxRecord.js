const mongoose = require('mongoose');

const taxRecordSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'FinanceInvoice', required: true },
  
  taxType: { type: String, required: true }, 
  ratePercentage: { type: Number, required: true },
  taxableAmount: { type: Number, required: true },
  taxAmount: { type: Number, required: true },
  
  region: { type: String }, 
  currency: { type: String, default: 'USD' },
  
  isRemitted: { type: Boolean, default: false } 
}, { timestamps: true });

module.exports = mongoose.models.TaxRecord || mongoose.model('TaxRecord', taxRecordSchema);
