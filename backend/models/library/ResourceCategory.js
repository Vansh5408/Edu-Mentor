const mongoose = require('mongoose');

const resourceCategorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  
  type: { type: String, enum: ['Subject', 'ClassLevel', 'Topic'], required: true },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'ResourceCategory' },
  
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true }
}, { timestamps: true });

module.exports = mongoose.models.ResourceCategory || mongoose.model('ResourceCategory', resourceCategorySchema);
