const mongoose = require('mongoose');

const recordingSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'MeetingSession', required: true },
  classroomId: { type: mongoose.Schema.Types.ObjectId, ref: 'VirtualClassroom', required: true },
  
  url: { type: String, required: true }, 
  durationSeconds: Number,
  fileSize: Number,
  
  visibility: { type: String, enum: ['Private', 'ClassOnly', 'Public'], default: 'ClassOnly' }
}, { timestamps: true });

module.exports = mongoose.models.Recording || mongoose.model('Recording', recordingSchema);
