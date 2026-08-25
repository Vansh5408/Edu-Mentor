const mongoose = require('mongoose');

const syncQueueSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  deviceSession: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DeviceSession'
  },
  actionType: {
    type: String,
    enum: ['LessonProgress', 'QuizAttempt', 'AssignmentDraft', 'ActivityLog'],
    required: true
  },
  payload: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Completed', 'Failed', 'Conflict'],
    default: 'Pending'
  },
  conflictResolutionDetails: {
    type: String
  },
  clientTimestamp: {
    type: Date,
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.models.SyncQueue || mongoose.model('SyncQueue', syncQueueSchema);
