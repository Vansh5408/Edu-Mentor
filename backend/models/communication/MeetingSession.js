const mongoose = require('mongoose');

const meetingSessionSchema = new mongoose.Schema({
  classroomId: { type: mongoose.Schema.Types.ObjectId, ref: 'VirtualClassroom', required: true },
  
  startTime: { type: Date, default: Date.now },
  endTime: Date,
  
  status: { type: String, enum: ['Active', 'Ended'], default: 'Active' },
  
  
  peakAttendance: { type: Number, default: 0 },
  chatMessagesCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.models.MeetingSession || mongoose.model('MeetingSession', meetingSessionSchema);
