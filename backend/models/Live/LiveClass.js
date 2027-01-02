const mongoose = require('mongoose');

const liveClassSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  
  teacherRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  courseRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  
  scheduledStartTime: { type: Date, required: true },
  scheduledEndTime: { type: Date, required: true },
  
  actualStartTime: { type: Date },
  actualEndTime: { type: Date },
  
  meetingProvider: { type: String, enum: ['Jitsi', 'Zoom', 'Daily', 'Agora'], default: 'Jitsi' },
  meetingId: { type: String, required: true, unique: true },
  meetingUrl: { type: String },
  meetingPassword: { type: String },
  
  status: { type: String, enum: ['Scheduled', 'Live', 'Completed', 'Cancelled'], default: 'Scheduled' },
  
  settings: {
    recordingEnabled: { type: Boolean, default: false },
    attendanceTracking: { type: Boolean, default: true },
    waitingRoom: { type: Boolean, default: false }
  }
}, { timestamps: true });

liveClassSchema.index({ courseRef: 1, scheduledStartTime: 1 });
liveClassSchema.index({ teacherRef: 1 });

module.exports = mongoose.models.LiveClass || mongoose.model('LiveClass', liveClassSchema);
