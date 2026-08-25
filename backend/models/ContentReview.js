const mongoose = require('mongoose');

const contentReviewSchema = new mongoose.Schema({
  draftId: { type: mongoose.Schema.Types.ObjectId, ref: 'LessonDraft', required: true },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'ContentProject' },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, 
  reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  status: {
    type: String,
    enum: ['pending', 'in_review', 'approved', 'rejected'],
    default: 'pending'
  },
  
  comments: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    blockId: mongoose.Schema.Types.ObjectId, 
    text: String,
    resolved: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }],
  
  submittedAt: { type: Date, default: Date.now },
  resolvedAt: Date
}, { timestamps: true });

module.exports = mongoose.models.ContentReview || mongoose.model('ContentReview', contentReviewSchema);
