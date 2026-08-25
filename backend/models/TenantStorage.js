const mongoose = require('mongoose');

const tenantStorageSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: true,
    unique: true
  },
  usedBytes: {
    type: Number,
    default: 0
  },
  fileCount: {
    type: Number,
    default: 0
  },
  
  breakdown: {
    images: { type: Number, default: 0 },
    videos: { type: Number, default: 0 },
    documents: { type: Number, default: 0 }
  }
}, { timestamps: true });

module.exports = mongoose.models.TenantStorage || mongoose.model('TenantStorage', tenantStorageSchema);
