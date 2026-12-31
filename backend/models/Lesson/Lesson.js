const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  courseRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  chapterRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter' },
  topicRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true },
  sequenceNumber: { type: Number, required: true },
  duration: { type: String, default: '0m' },
  content: { type: String },
  videoRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Video' },
  notesRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Notes' },
  isPreview: { type: Boolean, default: false },
  status: { type: String, enum: ['Draft', 'Published'], default: 'Draft' }
}, { timestamps: true });

lessonSchema.index({ topicRef: 1, sequenceNumber: 1 });
lessonSchema.index({ courseRef: 1, chapterRef: 1, sequenceNumber: 1 });

module.exports = mongoose.models.Lesson || mongoose.model('Lesson', lessonSchema);
