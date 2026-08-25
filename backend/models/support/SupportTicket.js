const mongoose = require('mongoose');

const supportTicketSchema = new mongoose.Schema({
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assigneeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  subject: { type: String, required: true },
  description: { type: String, required: true }, 
  
  category: { type: String, enum: ['Technical', 'Account', 'Payment', 'Course', 'Feature Request', 'Bug Report', 'Other'], required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  
  status: { type: String, enum: ['Created', 'Assigned', 'In Progress', 'Waiting For User', 'Escalated', 'Resolved', 'Closed'], default: 'Created' },
  
  aiSuggestedCategory: String,
  aiSuggestedPriority: String,
  
  resolvedAt: Date,
}, { timestamps: true });


supportTicketSchema.index({ tenantId: 1, status: 1, priority: 1 });
supportTicketSchema.index({ assigneeId: 1, status: 1 });

module.exports = mongoose.models.SupportTicket || mongoose.model('SupportTicket', supportTicketSchema);
