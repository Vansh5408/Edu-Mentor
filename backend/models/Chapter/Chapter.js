const mongoose = require('mongoose');

const chapterSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  courseRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  description: { type: String, trim: true },
  board: { type: String, enum: ['CBSE', 'ICSE', 'State', 'General'], default: 'CBSE' },
  classLevel: { type: String, trim: true },
  subject: { type: String, trim: true },
  order: { type: Number },
  sequenceNumber: { type: Number, required: true },
  topics: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Topic' }]
}, { timestamps: true });

chapterSchema.pre('validate', function syncOrder() {
  if (this.order === undefined || this.order === null) {
    this.order = this.sequenceNumber;
  } else if (this.sequenceNumber === undefined || this.sequenceNumber === null) {
    this.sequenceNumber = this.order;
  }
});

chapterSchema.index({ courseRef: 1, sequenceNumber: 1 });
chapterSchema.index({ board: 1, classLevel: 1, subject: 1, order: 1 });

module.exports = mongoose.models.Chapter || mongoose.model('Chapter', chapterSchema);
