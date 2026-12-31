const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  instructions: { type: String },

  courseRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  chapterRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter' },
  lessonRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  pdfUrl: { type: String },

  maximumMarks: { type: Number, required: true },
  passingMarks: { type: Number, default: 0 },

  availableFrom: { type: Date, default: Date.now },
  deadline: { type: Date, required: true },

  allowedFileTypes: [{ type: String }],
  maximumFileSize: { type: Number, default: 5 },

  allowResubmission: { type: Boolean, default: false },
  maximumAttempts: { type: Number, default: 1 },

  status: { type: String, enum: ['Draft', 'Published', 'Closed'], default: 'Draft' }
}, { timestamps: true });

assignmentSchema.index({ courseRef: 1, status: 1, deadline: 1 });
assignmentSchema.index({ createdBy: 1, createdAt: -1 });
assignmentSchema.index({ deadline: 1 });

module.exports = mongoose.models.Assignment || mongoose.model('Assignment', assignmentSchema);
