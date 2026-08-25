const mongoose = require('mongoose');

const reportExecutionSchema = new mongoose.Schema({
  reportDefinitionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ReportDefinition', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  status: { type: String, enum: ['Pending', 'Processing', 'Completed', 'Failed'], default: 'Pending' },
  
  fileUrl: String, 
  
  rowCount: Number,
  errorMessage: String,
  
  executionTimeMs: Number
}, { timestamps: true });

module.exports = mongoose.models.ReportExecution || mongoose.model('ReportExecution', reportExecutionSchema);
