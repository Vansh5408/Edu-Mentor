const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  courseRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  completedLessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }],
  completionPercentage: { type: Number, default: 0, min: 0, max: 100 },
  lastWatchedLesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' },
  totalWatchTime: { type: Number, default: 0 }
}, { timestamps: true });

progressSchema.index({ studentRef: 1, courseRef: 1 }, { unique: true });
progressSchema.index({ courseRef: 1, completionPercentage: -1 });

module.exports = mongoose.models.Progress || mongoose.model('Progress', progressSchema);
