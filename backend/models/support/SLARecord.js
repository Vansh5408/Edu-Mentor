const mongoose = require('mongoose');

const slaRecordSchema = new mongoose.Schema({
  ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'SupportTicket', required: true, unique: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  priority: { type: String, required: true },
  
  targetResponseTime: Date,
  actualResponseTime: Date,
  
  targetResolutionTime: Date,
  actualResolutionTime: Date,
  
  isResponseBreached: { type: Boolean, default: false },
  isResolutionBreached: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.models.SLARecord || mongoose.model('SLARecord', slaRecordSchema);
