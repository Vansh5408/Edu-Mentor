const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' }, 
  
  name: { type: String, required: true }, 
  description: String,
  
  isSystem: { type: Boolean, default: false }, 
  
  permissions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Permission' }]
}, { timestamps: true });

module.exports = mongoose.models.Role || mongoose.model('Role', roleSchema);
