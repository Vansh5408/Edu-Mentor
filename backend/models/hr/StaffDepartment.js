const mongoose = require('mongoose');

const staffDepartmentSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  
  name: { type: String, required: true }, 
  headId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  
  description: String,
  
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.models.StaffDepartment || mongoose.model('StaffDepartment', staffDepartmentSchema);
