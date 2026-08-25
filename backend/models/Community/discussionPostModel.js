const mongoose = require('mongoose');

const discussionPostSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Post title is required'],
    trim: true,
    maxlength: 150
  },
  content: {
    type: String,
    required: [true, 'Post content is required']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'authorModel',
    required: true
  },
  authorModel: {
    type: String,
    required: true,
    enum: ['Student', 'Teacher', 'Admin']
  },
  category: {
    type: String,
    required: true,
    enum: ['Mathematics', 'Science', 'English', 'Hindi', 'Social Science', 'Computer Science', 'Exam Preparation', 'General Doubts']
  },
  className: {
    type: String,
    trim: true
  },
  subject: {
    type: String,
    trim: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  tags: [{
    type: String,
    trim: true
  }],
  images: [{
    type: String 
  }],
  views: {
    type: Number,
    default: 0
  },
  upvotes: {
    type: Number,
    default: 0
  },
  downvotes: {
    type: Number,
    default: 0
  },
  answerCount: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['Active', 'Closed', 'Archived', 'Flagged'],
    default: 'Active'
  },
  isSolved: {
    type: Boolean,
    default: false
  },
  acceptedAnswer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Answer'
  }
}, { timestamps: true });


discussionPostSchema.index({ title: 'text', content: 'text', tags: 'text' });
discussionPostSchema.index({ category: 1, isSolved: 1, createdAt: -1 });

module.exports = mongoose.models.DiscussionPost || mongoose.model('DiscussionPost', discussionPostSchema);
