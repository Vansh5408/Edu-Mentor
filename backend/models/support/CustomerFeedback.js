const mongoose = require('mongoose');

const customerFeedbackSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  type: { type: String, enum: ['Support Experience', 'Platform Feedback', 'Feature Request'], required: true },
  referenceId: { type: mongoose.Schema.Types.ObjectId }, 
  
  rating: { type: Number, min: 1, max: 5 },
  comments: String
}, { timestamps: true });

module.exports = mongoose.models.CustomerFeedback || mongoose.model('CustomerFeedback', customerFeedbackSchema);
