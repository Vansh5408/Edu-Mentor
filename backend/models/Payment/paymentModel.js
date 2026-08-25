const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  transactionId: {
    type: String, 
    required: true,
    unique: true
  },
  gateway: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'USD'
  },
  paymentMethod: {
    type: String 
  },
  status: {
    type: String,
    enum: ['Pending', 'Succeeded', 'Failed', 'Refunded'],
    default: 'Pending'
  },
  gatewayResponse: {
    type: mongoose.Schema.Types.Mixed 
  }
}, { timestamps: true });

module.exports = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
