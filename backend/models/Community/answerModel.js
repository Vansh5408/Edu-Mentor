const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DiscussionPost',
    required: true,
    index: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'authorModel'
  },
  authorModel: {
    type: String,
    enum: ['Student', 'Teacher', 'Admin', 'AI']
  },
  content: {
    type: String,
    required: true
  },
  attachments: [{
    type: String 
  }],
  isTeacherAnswer: {
    type: Boolean,
    default: false
  },
  isAIAnswer: {
    type: Boolean,
    default: false
  },
  upvotes: {
    type: Number,
    default: 0
  },
  downvotes: {
    type: Number,
    default: 0
  },
  isAccepted: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.models.Answer || mongoose.model('Answer', answerSchema);
