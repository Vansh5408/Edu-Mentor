const mongoose = require('mongoose');

const userInvitationSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  
  email: { type: String, required: true },
  roleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Role' }, 
  
  token: { type: String, required: true, unique: true },
  
  status: { type: String, enum: ['Pending', 'Accepted', 'Expired'], default: 'Pending' },
  expiresAt: { type: Date, required: true }
}, { timestamps: true });

module.exports = mongoose.models.UserInvitation || mongoose.model('UserInvitation', userInvitationSchema);
