const mongoose = require('mongoose');

const securityNotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  userType: { type: String, required: true, enum: ['Student', 'Teacher', 'Admin', 'Parent'] },
  type: { type: String, enum: ['NewLogin', 'PasswordChanged', 'SuspiciousActivity', '2FA_Enabled'], required: true },
  message: { type: String, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

securityNotificationSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.models.SecurityNotification || mongoose.model('SecurityNotification', securityNotificationSchema);
