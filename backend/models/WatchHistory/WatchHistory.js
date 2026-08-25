const mongoose = require('mongoose');

const watchHistorySchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  lessonRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
  watchedDuration: { type: Number, default: 0 }, 
  lastPosition: { type: Number, default: 0 }, 
  completed: { type: Boolean, default: false },
  lastViewedDate: { type: Date, default: Date.now }
}, { timestamps: true });

watchHistorySchema.index({ studentRef: 1, lessonRef: 1 }, { unique: true });

module.exports = mongoose.models.WatchHistory || mongoose.model('WatchHistory', watchHistorySchema);
