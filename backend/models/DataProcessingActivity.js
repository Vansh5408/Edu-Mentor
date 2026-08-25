const mongoose = require('mongoose');

const dataProcessingActivitySchema = new mongoose.Schema({
  processName: { type: String, required: true },
  purpose: { type: String, required: true },
  dataCategories: [{ type: String }],
  dataSubjects: [{ type: String }], 
  dataSources: [{ type: String }], 
  dataDestinations: [{ type: String }], 
  lawfulBasis: { type: String }, 
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.models.DataProcessingActivity || mongoose.model('DataProcessingActivity', dataProcessingActivitySchema);
