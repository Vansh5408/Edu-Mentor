const mongoose = require('mongoose');

const classScheduleSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  class: { type: String, required: true },
  section: { type: String, required: true },
  
  dayOfWeek: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], required: true },
  
  periods: [{
    periodNumber: Number,
    startTime: String, 
    endTime: String,
    subject: String,
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    roomAllocation: String
  }]
}, { timestamps: true });

classScheduleSchema.index({ class: 1, section: 1, dayOfWeek: 1 });

module.exports = mongoose.models.ClassSchedule || mongoose.model('ClassSchedule', classScheduleSchema);
