const mongoose = require('mongoose');

const analyticsEventSchema = new mongoose.Schema({
  eventType: {
    type: String,
    required: true,
    enum: [
      'Login', 'Logout', 'CourseOpen', 'LessonStarted', 'LessonCompleted',
      'QuizStarted', 'QuizCompleted', 'AssignmentSubmitted', 'LiveClassJoined',
      'CertificateEarned', 'AIChatUsed', 'PaymentCompleted'
    ]
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'userModel',
    required: true
  },
  userModel: {
    type: String,
    required: true,
    enum: ['Student', 'Teacher', 'Admin']
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId, 
  },
  entityType: {
    type: String
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed 
  }
}, { timestamps: true });


analyticsEventSchema.index({ eventType: 1, user: 1, createdAt: -1 });
analyticsEventSchema.index({ entityId: 1, eventType: 1 });

module.exports = mongoose.models.AnalyticsEvent || mongoose.model('AnalyticsEvent', analyticsEventSchema);
