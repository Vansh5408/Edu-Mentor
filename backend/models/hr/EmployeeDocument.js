const mongoose = require('mongoose');

const employeeDocumentSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  title: { type: String, required: true },
  documentType: { type: String, enum: ['Contract', 'ID', 'Tax Form', 'Certificate', 'Other'], required: true },
  
  fileUrl: { type: String, required: true },
  
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  isVerified: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.models.EmployeeDocument || mongoose.model('EmployeeDocument', employeeDocumentSchema);
