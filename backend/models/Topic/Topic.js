const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  chapterRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter', required: true },
  description: { type: String },
  sequenceNumber: { type: Number, required: true },
  lessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }] 
}, { timestamps: true });

topicSchema.index({ chapterRef: 1, sequenceNumber: 1 });

module.exports = mongoose.models.Topic || mongoose.model('Topic', topicSchema);
