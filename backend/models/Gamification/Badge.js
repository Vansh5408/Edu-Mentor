const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' }, 
  
  name: { type: String, required: true },
  description: String,
  imageUrl: String,
  
  category: { type: String, enum: ['Consistency', 'Performance', 'Community', 'Milestone'] },
  rarity: { type: String, enum: ['Common', 'Rare', 'Epic', 'Legendary'], default: 'Common' },
  
  
  rules: {
    actionType: String,
    requiredCount: Number,
    specificCourseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }
  }
}, { timestamps: true });

module.exports = mongoose.models.Badge || mongoose.model('Badge', badgeSchema);
