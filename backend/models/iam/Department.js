const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  campusId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campus' }, 
  
  name: { type: String, required: true }, 
  headId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.models.Department || mongoose.model('Department', departmentSchema);
