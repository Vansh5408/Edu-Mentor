const mongoose = require('mongoose');

const trainingProgramSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  
  title: { type: String, required: true },
  description: String,
  
  instructorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  startDate: Date,
  endDate: Date,
  
  type: { type: String, enum: ['Workshop', 'Online Course', 'Seminar', 'Mandatory Compliance'], required: true },
  
  enrolledEmployees: [{
      employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      status: { type: String, enum: ['Enrolled', 'In Progress', 'Completed', 'Dropped'], default: 'Enrolled' },
      completionDate: Date
  }]
}, { timestamps: true });

module.exports = mongoose.models.TrainingProgram || mongoose.model('TrainingProgram', trainingProgramSchema);
