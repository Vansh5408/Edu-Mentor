const mongoose = require('mongoose');

const internshipSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  company: { type: String, required: true },
  role: { type: String, required: true },
  location: String,
  type: { type: String, enum: ['Remote', 'On-site', 'Hybrid'] },
  
  applicationStatus: { 
    type: String, 
    enum: ['Wishlist', 'Applied', 'Interviewing', 'Offered', 'Rejected', 'Accepted'],
    default: 'Wishlist'
  },
  
  dates: {
    applied: Date,
    interview: Date,
    offerDeadline: Date,
    startDate: Date,
    endDate: Date
  },
  
  stipend: {
    amount: Number,
    currency: { type: String, default: 'INR' },
    frequency: { type: String, enum: ['Monthly', 'Total'] }
  },
  
  notes: String,
  url: String
}, { timestamps: true });

module.exports = mongoose.models.Internship || mongoose.model('Internship', internshipSchema);
