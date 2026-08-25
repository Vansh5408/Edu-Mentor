const mongoose = require('mongoose');

const resourceCollectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  type: { type: String, enum: ['Study Pack', 'Exam Prep', 'Teacher Resource Pack', 'Custom'], default: 'Custom' },
  
  resources: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LibraryResource' }],
  
  isPublic: { type: Boolean, default: false } 
}, { timestamps: true });

module.exports = mongoose.models.ResourceCollection || mongoose.model('ResourceCollection', resourceCollectionSchema);
