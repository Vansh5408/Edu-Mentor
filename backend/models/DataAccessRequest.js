const mongoose = require('mongoose');

const dataAccessRequestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  requestType: { type: String, enum: ['View Data', 'Download Data', 'Update Data', 'Delete Data', 'Privacy Inquiry'], required: true },
  status: { type: String, enum: ['Pending', 'In Review', 'Approved', 'Fulfilled', 'Rejected'], default: 'Pending' },
  details: { type: String }, 
  adminNotes: { type: String },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  dueDate: { type: Date },
  fulfilledAt: { type: Date },
  downloadLink: { type: String } 
}, { timestamps: true });

module.exports = mongoose.models.DataAccessRequest || mongoose.model('DataAccessRequest', dataAccessRequestSchema);
