const mongoose = require('mongoose');

const leaveRequestSchema = new mongoose.Schema({
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  role: { type: String, enum: ['Student', 'Teacher', 'Admin'], required: true },
  
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  reason: { type: String, required: true },
  
  documentUrl: String,
  
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  adminRemarks: String
}, { timestamps: true });

module.exports = mongoose.models.LeaveRequest || mongoose.model('LeaveRequest', leaveRequestSchema);
