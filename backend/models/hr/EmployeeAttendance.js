const mongoose = require('mongoose');

const employeeAttendanceSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  date: { type: Date, required: true }, 
  
  clockInTime: Date,
  clockOutTime: Date,
  
  totalHoursWorked: { type: Number, default: 0 },
  
  status: { type: String, enum: ['Present', 'Absent', 'Late', 'Half-Day', 'On Leave'], required: true },
  notes: String
}, { timestamps: true });

employeeAttendanceSchema.index({ organizationId: 1, userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.models.EmployeeAttendance || mongoose.model('EmployeeAttendance', employeeAttendanceSchema);
