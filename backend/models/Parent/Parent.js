const mongoose = require('mongoose');

const parentSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  fullName: { type: String, required: true, trim: true }, 
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  
  phone: { type: String, trim: true },
  profileImage: { type: String },
  address: { type: String },
  
  role: { type: String, default: 'Parent', enum: ['Parent'] },
  status: { type: String, default: 'Active', enum: ['Active', 'Suspended', 'Deleted'] },
  emailVerified: { type: Boolean, default: false },
  
  lastLogin: { type: Date }
}, { timestamps: true });

parentSchema.pre('save', function() {
  if (!this.name && this.fullName) {
    this.name = this.fullName;
  }
  
});


module.exports = mongoose.models.Parent || mongoose.model('Parent', parentSchema);
