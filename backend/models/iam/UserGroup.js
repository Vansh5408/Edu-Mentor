const mongoose = require('mongoose');

const userGroupSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  
  name: { type: String, required: true },
  description: String,
  
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  assignedRoles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Role' }] 
}, { timestamps: true });

module.exports = mongoose.models.UserGroup || mongoose.model('UserGroup', userGroupSchema);
