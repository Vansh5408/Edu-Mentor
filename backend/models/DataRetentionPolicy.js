const mongoose = require('mongoose');

const dataRetentionPolicySchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  dataType: { type: String, enum: ['Student Records', 'Financial Records', 'Communication Records', 'Learning History', 'Audit Logs'], required: true },
  retentionPeriodDays: { type: Number, required: true },
  archiveAfterDays: { type: Number },
  actionAtEnd: { type: String, enum: ['Delete', 'Archive', 'Anonymize'], required: true },
  legalHold: { type: Boolean, default: false },
  legalHoldReason: { type: String }
}, { timestamps: true });

module.exports = mongoose.models.DataRetentionPolicy || mongoose.model('DataRetentionPolicy', dataRetentionPolicySchema);
