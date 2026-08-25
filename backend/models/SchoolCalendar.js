const mongoose = require('mongoose');

const schoolCalendarSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  title: { type: String, required: true },
  description: String,
  
  type: { type: String, enum: ['Holiday', 'Examination', 'Event', 'Sports Day', 'Parent Meeting', 'Notice'], required: true },
  
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  
  targetAudience: [{ type: String, enum: ['All', 'Students', 'Teachers', 'Parents'] }],
  targetClasses: [String], 
  
  isPublished: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.SchoolCalendar || mongoose.model('SchoolCalendar', schoolCalendarSchema);
