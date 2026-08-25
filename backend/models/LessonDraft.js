const mongoose = require('mongoose');

const contentBlockSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: [
      'heading', 'paragraph', 'image', 'video', 'audio', 'quote', 'callout',
      'code', 'formula', 'checklist', 'table', 'divider', 'button',
      'quiz', 'assignment', 'poll', 'file', 'embed', 'pdf'
    ],
    required: true
  },
  content: mongoose.Schema.Types.Mixed, 
  settings: mongoose.Schema.Types.Mixed, 
  order: Number, 
  metadata: mongoose.Schema.Types.Mixed 
}, { _id: true }); 

const lessonDraftSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'ContentProject', required: true },
  title: { type: String, required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  blocks: [contentBlockSchema],
  
  status: {
    type: String,
    enum: ['draft', 'in_review', 'approved', 'rejected'],
    default: 'draft'
  },
  
  validationErrors: [{
    blockId: mongoose.Schema.Types.ObjectId,
    message: String
  }],
  
  currentReviewId: { type: mongoose.Schema.Types.ObjectId, ref: 'ContentReview' },
  publishedVersionId: { type: mongoose.Schema.Types.ObjectId, ref: 'LessonVersion' }
}, { timestamps: true });

module.exports = {
  ContentBlock: mongoose.model('ContentBlock', contentBlockSchema), 
  LessonDraft: mongoose.model('LessonDraft', lessonDraftSchema),
  contentBlockSchema 
};
