const mongoose = require('mongoose');

const resourceReviewSchema = new mongoose.Schema({
  resourceId: { type: mongoose.Schema.Types.ObjectId, ref: 'LibraryResource', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: String,
  
  isApproved: { type: Boolean, default: true } 
}, { timestamps: true });

resourceReviewSchema.index({ resourceId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.models.ResourceReview || mongoose.model('ResourceReview', resourceReviewSchema);
