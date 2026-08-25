const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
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
    required: true,
    index: true
  },
  entityType: {
    type: String,
    required: true,
    enum: ['DiscussionPost', 'Answer']
  },
  voteType: {
    type: String,
    required: true,
    enum: ['upvote', 'downvote']
  }
}, { timestamps: true });


voteSchema.index({ user: 1, entityId: 1, entityType: 1 }, { unique: true });

module.exports = mongoose.models.Vote || mongoose.model('Vote', voteSchema);
