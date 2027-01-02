const mongoose = require('mongoose');

const leaveRequestSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  leaveType: { type: String, enum: ['Annual', 'Sick', 'Maternity/Paternity', 'Unpaid', 'Other'], required: true },
  
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  
  reason: { type: String, required: true },
  
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Cancelled'], default: 'Pending' },
  
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvalDate: Date,
  comments: String
}, { timestamps: true });

module.exports = mongoose.models.HRLeaveRequest || mongoose.model('HRLeaveRequest', leaveRequestSchema);
