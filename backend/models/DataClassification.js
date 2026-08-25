const mongoose = require('mongoose');

const dataClassificationSchema = new mongoose.Schema({
  level: { type: String, enum: ['Public', 'Internal', 'Confidential', 'Sensitive', 'Highly Sensitive'], required: true, unique: true },
  description: { type: String, required: true },
  handlingRequirements: { type: String }, 
  requiresAuditLogging: { type: Boolean, default: true },
  accessApprovalRequired: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.models.DataClassification || mongoose.model('DataClassification', dataClassificationSchema);
