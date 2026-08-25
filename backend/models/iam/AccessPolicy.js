const mongoose = require('mongoose');

const accessPolicySchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  
  name: { type: String, required: true },
  description: String,
  
  
  timeRestrictions: {
      enabled: { type: Boolean, default: false },
      startTime: String, 
      endTime: String    
  },
  
  
  ipRestrictions: {
      enabled: { type: Boolean, default: false },
      allowedIPs: [String]
  },
  
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.AccessPolicy || mongoose.model('AccessPolicy', accessPolicySchema);
