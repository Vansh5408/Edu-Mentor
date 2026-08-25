const mongoose = require('mongoose');

const offlineActivitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  deviceSession: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DeviceSession'
  },
  activityType: {
    type: String,
    enum: ['VideoWatched', 'DocumentRead', 'AppOpened', 'ContentDownloaded', 'ContentDeleted'],
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  lesson: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  },
  duration: {
    type: Number, 
    default: 0
  },
  clientTimestamp: {
    type: Date,
    required: true
  },
  synced: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.models.OfflineActivity || mongoose.model('OfflineActivity', offlineActivitySchema);
