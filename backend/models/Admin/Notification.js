const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  message: { type: String, required: true },
  
  targetAudience: { 
    type: String, 
    enum: ['All', 'Students', 'Teachers'], 
    default: 'All' 
  },
  
  status: { type: String, enum: ['Draft', 'Scheduled', 'Sent'], default: 'Draft' },
  scheduledFor: { type: Date },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.models.AdminNotification || mongoose.model('AdminNotification', notificationSchema);
