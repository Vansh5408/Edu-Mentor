const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  itemType: { type: String, enum: ['Course', 'LibraryResource', 'Quiz', 'PracticeTest'], required: true },
  itemId: { type: mongoose.Schema.Types.ObjectId, required: true },
  
  
  explanation: { type: String, required: true }, 
  
  confidenceScore: { type: Number, min: 0, max: 100 }, 
  
  status: { type: String, enum: ['New', 'Viewed', 'Acted Upon', 'Dismissed'], default: 'New' }
}, { timestamps: true });

module.exports = mongoose.models.Recommendation || mongoose.model('Recommendation', recommendationSchema);
