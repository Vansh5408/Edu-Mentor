const mongoose = require('mongoose');

const tenantDomainSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: true
  },
  domain: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  isPrimary: {
    type: Boolean,
    default: false
  },
  isCustom: {
    type: Boolean, 
    default: false
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'failed'],
    default: 'active'
  }
}, { timestamps: true });


tenantDomainSchema.index({ tenantId: 1, isPrimary: 1 }, { unique: true, partialFilterExpression: { isPrimary: true } });

module.exports = mongoose.models.TenantDomain || mongoose.model('TenantDomain', tenantDomainSchema);
