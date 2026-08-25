const mongoose = require('mongoose');

const notesSchema = new mongoose.Schema({
  lessonRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
  title: { type: String, required: true },
  description: { type: String },
  pdfUrl: { type: String, required: true },
  fileSize: { type: String }, 
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' }
}, { timestamps: true });

notesSchema.index({ lessonRef: 1 });

module.exports = mongoose.models.Notes || mongoose.model('Notes', notesSchema);
