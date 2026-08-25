const mongoose = require('mongoose');

const securityPolicySchema = new mongoose.Schema({
  role: { type: String, required: true, unique: true },
  permissions: {
    userManagement: [{ type: String, enum: ['Create', 'Read', 'Update', 'Delete', 'Approve', 'Export'] }],
    courseManagement: [{ type: String, enum: ['Create', 'Read', 'Update', 'Delete', 'Approve', 'Export'] }],
    quizManagement: [{ type: String, enum: ['Create', 'Read', 'Update', 'Delete', 'Approve', 'Export'] }],
    paymentManagement: [{ type: String, enum: ['Create', 'Read', 'Update', 'Delete', 'Approve', 'Export'] }],
    systemConfiguration: [{ type: String, enum: ['Create', 'Read', 'Update', 'Delete', 'Approve', 'Export'] }]
  },
  enforce2FA: { type: Boolean, default: false },
  sessionTimeoutMinutes: { type: Number, default: 1440 }, 
  maxFailedLogins: { type: Number, default: 5 },
  passwordExpiryDays: { type: Number, default: 90 }
}, { timestamps: true });

module.exports = mongoose.models.SecurityPolicy || mongoose.model('SecurityPolicy', securityPolicySchema);
