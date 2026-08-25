const mongoose = require('mongoose');

const employeeProfileSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true }, 
  
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'StaffDepartment' },
  managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  
  employeeId: { type: String, required: true, unique: true },
  jobTitle: { type: String, required: true },
  
  employmentType: { type: String, enum: ['Full-Time', 'Part-Time', 'Contract', 'Intern'], required: true },
  status: { type: String, enum: ['Active', 'On Leave', 'Terminated', 'Probation'], default: 'Active' },
  
  joiningDate: { type: Date, required: true },
  terminationDate: Date,
  
  salaryBand: String, 
  
  emergencyContact: {
      name: String,
      relation: String,
      phone: String
  }
}, { timestamps: true });

module.exports = mongoose.models.EmployeeProfile || mongoose.model('EmployeeProfile', employeeProfileSchema);
