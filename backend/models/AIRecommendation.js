const mongoose = require('mongoose');

const aiRecommendationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  type: { type: String, enum: ['Learning', 'Teaching', 'Administrative', 'Business'], required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  
  contextRef: {
    model: String, 
    id: mongoose.Schema.Types.ObjectId
  },
  
  isRead: { type: Boolean, default: false },
  isActioned: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.models.AIRecommendation || mongoose.model('AIRecommendation', aiRecommendationSchema);
