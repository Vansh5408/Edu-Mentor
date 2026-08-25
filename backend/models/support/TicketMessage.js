const mongoose = require('mongoose');

const ticketMessageSchema = new mongoose.Schema({
  ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'SupportTicket', required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  message: { type: String, required: true },
  isInternalNote: { type: Boolean, default: false }, 
  
  aiDrafted: { type: Boolean, default: false }, 
  
  attachments: [{ url: String, filename: String }]
}, { timestamps: true });

ticketMessageSchema.index({ ticketId: 1, createdAt: 1 });

module.exports = mongoose.models.TicketMessage || mongoose.model('TicketMessage', ticketMessageSchema);
