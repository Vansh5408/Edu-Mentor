const mongoose = require('mongoose');
const { contentBlockSchema } = require('./LessonDraft');

const lessonVersionSchema = new mongoose.Schema({
  lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'ContentProject' },
  title: { type: String, required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  versionNumber: { type: Number, required: true },
  
  
  blocks: [contentBlockSchema],
  
  publishedAt: { type: Date, default: Date.now },
  publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  commitMessage: String,
  
  status: {
    type: String,
    enum: ['active', 'archived', 'rolled_back'],
    default: 'active'
  }
}, { timestamps: true });


lessonVersionSchema.index({ lessonId: 1, versionNumber: 1 }, { unique: true });

module.exports = mongoose.models.LessonVersion || mongoose.model('LessonVersion', lessonVersionSchema);
