const mongoose = require('mongoose');


const teacherProfileSchema = new mongoose.Schema({
  employeeProfileId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmployeeProfile', required: true, unique: true },
  
  qualifications: [String], 
  subjects: [String], 
  
  yearsOfExperience: { type: Number, default: 0 },
  certifications: [String],
  
  
  currentAssignedClasses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  totalStudentsAssigned: { type: Number, default: 0 },
  weeklyTeachingHours: { type: Number, default: 0 },
  
  professionalGoals: String
}, { timestamps: true });

module.exports = mongoose.models.TeacherProfile || mongoose.model('TeacherProfile', teacherProfileSchema);
