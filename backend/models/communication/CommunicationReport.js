const mongoose = require('mongoose');

const communicationReportSchema = new mongoose.Schema({
  messageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Message', required: true },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  reason: { type: String, required: true }, 
  
  status: { type: String, enum: ['Pending Review', 'Resolved', 'Dismissed'], default: 'Pending Review' },
  
  moderatorNotes: String,
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.models.CommunicationReport || mongoose.model('CommunicationReport', communicationReportSchema);
