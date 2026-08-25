const mongoose = require('mongoose');

const marketplaceReviewSchema = new mongoose.Schema({
  pluginId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plugin', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  comment: { type: String, required: true, trim: true, maxlength: 1000 },
  
  status: { type: String, enum: ['Published', 'Pending Moderation', 'Rejected'], default: 'Published' },
  
  helpfulVotes: { type: Number, default: 0 }
}, { timestamps: true });


marketplaceReviewSchema.index({ pluginId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.models.MarketplaceReview || mongoose.model('MarketplaceReview', marketplaceReviewSchema);
