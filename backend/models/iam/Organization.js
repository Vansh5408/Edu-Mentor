const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  domain: { type: String, unique: true, sparse: true }, 
  
  
  legacyTenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  settings: {
      requireSSO: { type: Boolean, default: false },
      maxCampuses: { type: Number, default: 1 }
  },
  
  status: { type: String, enum: ['Active', 'Suspended', 'Archived'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.models.Organization || mongoose.model('Organization', organizationSchema);
