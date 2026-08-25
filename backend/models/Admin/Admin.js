const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  profileImage: { type: String },
  permissions: { 
    type: [String], 
    enum: ['MANAGE_USERS', 'MANAGE_COURSES', 'MANAGE_SETTINGS', 'MANAGE_SYSTEM'],
    default: ['MANAGE_USERS', 'MANAGE_COURSES']
  },
  role: { type: String, default: 'Admin', enum: ['Admin'] },
  status: { type: String, default: 'Active', enum: ['Active', 'Suspended'] },
  emailVerified: { type: Boolean, default: true },
  lastLogin: { type: Date }
}, { timestamps: true });


module.exports = mongoose.models.Admin || mongoose.model('Admin', adminSchema);
