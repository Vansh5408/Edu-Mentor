const mongoose = require('mongoose');

const attendanceSessionSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  class: { type: String, required: true },
  section: { type: String, required: true },
  
  date: { type: Date, required: true },
  period: { type: String }, 
  subject: { type: String },
  
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isFinalized: { type: Boolean, default: false }
}, { timestamps: true });

attendanceSessionSchema.index({ class: 1, section: 1, date: 1 });

module.exports = mongoose.models.AttendanceSession || mongoose.model('AttendanceSession', attendanceSessionSchema);
