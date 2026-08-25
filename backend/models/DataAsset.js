const mongoose = require('mongoose');

const dataAssetSchema = new mongoose.Schema({
  name: { type: String, required: true }, 
  description: { type: String },
  category: { type: String, enum: ['Student Data', 'Teacher Data', 'Parent Data', 'Financial Data', 'Learning Data', 'Analytics Data', 'AI Data', 'Communication Data', 'System Data'], required: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, 
  location: { type: String, required: true }, 
  classificationLevel: { type: mongoose.Schema.Types.ObjectId, ref: 'DataClassification' },
  retentionPolicyId: { type: mongoose.Schema.Types.ObjectId, ref: 'DataRetentionPolicy' },
  status: { type: String, enum: ['Active', 'Archived', 'Deprecated'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.models.DataAsset || mongoose.model('DataAsset', dataAssetSchema);
