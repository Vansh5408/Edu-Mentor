const mongoose = require('mongoose');

const parentTeacherMeetingSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true }, 
  
  status: { type: String, enum: ['Requested', 'Scheduled', 'Completed', 'Cancelled'], default: 'Requested' },
  mode: { type: String, enum: ['In-person', 'Online'], default: 'In-person' },
  meetingLink: String, 
  
  agenda: String,
  meetingNotes: String, 
  attendanceMarked: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.models.ParentTeacherMeeting || mongoose.model('ParentTeacherMeeting', parentTeacherMeetingSchema);
