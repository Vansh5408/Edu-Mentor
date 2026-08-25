const mongoose = require('mongoose');

const bookmarkSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'userModel',
    required: true
  },
  userModel: {
    type: String,
    required: true,
    enum: ['Student', 'Teacher']
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DiscussionPost',
    required: true
  }
}, { timestamps: true });

bookmarkSchema.index({ user: 1, post: 1 }, { unique: true });

module.exports = mongoose.models.Bookmark || mongoose.model('Bookmark', bookmarkSchema);
