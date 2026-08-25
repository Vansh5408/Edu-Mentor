const mongoose = require('mongoose');

const studySessionSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  courseRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  lessonRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' },
  
  startTime: { type: Date, required: true, default: Date.now },
  endTime: { type: Date },
  duration: { type: Number, default: 0 }, 
  
  sessionDate: { type: Date, required: true }, 
  
  deviceInfo: { type: String }
}, { timestamps: true });

studySessionSchema.index({ studentRef: 1, sessionDate: -1 });

module.exports = mongoose.models.StudySession || mongoose.model('StudySession', studySessionSchema);
