const mongoose = require('mongoose');

const chapterSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  courseRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  description: { type: String },
  sequenceNumber: { type: Number, required: true },
  topics: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Topic' }]
}, { timestamps: true });

chapterSchema.index({ courseRef: 1, sequenceNumber: 1 });

module.exports = mongoose.models.Chapter || mongoose.model('Chapter', chapterSchema);
