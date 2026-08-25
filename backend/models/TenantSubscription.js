const mongoose = require('mongoose');

const tenantSubscriptionSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: true,
    unique: true
  },
  plan: {
    type: String,
    enum: ['Free Trial', 'Basic', 'Professional', 'Enterprise'],
    required: true
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date,
    required: true
  },
  autoRenew: {
    type: Boolean,
    default: true
  },
  usageLimits: {
    students: { type: Number, default: 100 },
    teachers: { type: Number, default: 10 },
    courses: { type: Number, default: 5 },
    storageGB: { type: Number, default: 5 },
    aiRequestsMonthly: { type: Number, default: 1000 },
    liveClasses: { type: Number, default: 10 },
    certificates: { type: Number, default: 500 },
    apiRequestsMonthly: { type: Number, default: 10000 }
  }
}, { timestamps: true });

module.exports = mongoose.models.TenantSubscription || mongoose.model('TenantSubscription', tenantSubscriptionSchema);
