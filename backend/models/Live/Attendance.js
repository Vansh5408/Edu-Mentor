const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  liveClassRef: { type: mongoose.Schema.Types.ObjectId, ref: 'LiveClass', required: true },
  
  joinTime: { type: Date, required: true, default: Date.now },
  leaveTime: { type: Date },
  
  attendanceDurationSeconds: { type: Number, default: 0 },
  
  status: { type: String, enum: ['Present', 'Late', 'Excused'], default: 'Present' },
  ipAddress: { type: String },
  device: { type: String }
}, { timestamps: true });



attendanceSchema.index({ liveClassRef: 1, studentRef: 1 });

module.exports = mongoose.models.Attendance || mongoose.model('Attendance', attendanceSchema);
