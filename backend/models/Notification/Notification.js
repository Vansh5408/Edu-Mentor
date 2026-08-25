const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['System', 'Course', 'Assignment', 'Quiz', 'Reminder', 'Achievement', 'Warning', 'Information'],
    required: true
  },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  
  targetUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  relatedCourse: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  relatedQuiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
  relatedAssignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment' },
  
  isRead: { type: Boolean, default: false },
  
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } 
}, { timestamps: true });

notificationSchema.index({ targetUser: 1, createdAt: -1 });
notificationSchema.index({ targetUser: 1, isRead: 1 });

module.exports = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
