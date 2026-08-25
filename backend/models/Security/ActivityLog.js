const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  userType: { type: String, required: true, enum: ['Student', 'Teacher', 'Admin', 'Parent'] },
  activityType: { type: String, enum: ['Security', 'Learning', 'Administrative', 'Account'], required: true },
  description: { type: String, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed },
  ipAddress: { type: String },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

activityLogSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.models.ActivityLog || mongoose.model('ActivityLog', activityLogSchema);
