const mongoose = require('mongoose');

const progressReportSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  parentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent' }, 
  
  reportType: { type: String, enum: ['Weekly', 'Monthly', 'Custom'], required: true },
  
  summaryData: { type: mongoose.Schema.Types.Mixed }, 
  pdfUrl: { type: String },
  
  startDate: { type: Date },
  endDate: { type: Date }
}, { timestamps: true });

progressReportSchema.index({ studentRef: 1, createdAt: -1 });

module.exports = mongoose.models.ProgressReport || mongoose.model('ProgressReport', progressReportSchema);
