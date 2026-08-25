const mongoose = require('mongoose');

const publishingJobSchema = new mongoose.Schema({
  draftId: { type: mongoose.Schema.Types.ObjectId, ref: 'LessonDraft', required: true },
  versionId: { type: mongoose.Schema.Types.ObjectId, ref: 'LessonVersion' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  triggeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  status: {
    type: String,
    enum: ['queued', 'processing', 'completed', 'failed'],
    default: 'queued'
  },
  
  progress: { type: Number, default: 0 }, 
  logs: [String],
  error: String,
  
  startedAt: Date,
  completedAt: Date
}, { timestamps: true });

module.exports = mongoose.models.PublishingJob || mongoose.model('PublishingJob', publishingJobSchema);
