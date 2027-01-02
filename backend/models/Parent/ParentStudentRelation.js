const mongoose = require('mongoose');

const parentStudentRelationSchema = new mongoose.Schema({
  parentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent', required: true },
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  
  relationType: { type: String, enum: ['Father', 'Mother', 'Guardian', 'Other'], default: 'Guardian' },
  
  approvalStatus: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' }
}, { timestamps: true });

parentStudentRelationSchema.index({ parentRef: 1, studentRef: 1 }, { unique: true });

module.exports = mongoose.models.ParentStudentRelation || mongoose.model('ParentStudentRelation', parentStudentRelationSchema);
