const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'reporterModel',
    required: true
  },
  reporterModel: {
    type: String,
    required: true,
    enum: ['Student', 'Teacher']
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  entityType: {
    type: String,
    required: true,
    enum: ['DiscussionPost', 'Answer', 'Comment']
  },
  reason: {
    type: String,
    required: true,
    enum: ['Spam', 'Harassment', 'Inappropriate Content', 'Off-topic', 'Other']
  },
  details: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Reviewed', 'Resolved', 'Dismissed'],
    default: 'Pending'
  }
}, { timestamps: true });

module.exports = mongoose.models.Report || mongoose.model('Report', reportSchema);
