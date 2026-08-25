const mongoose = require('mongoose');

const downloadableContentSchema = new mongoose.Schema({
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  chapter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chapter',
    required: true
  },
  lesson: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson',
    required: true
  },
  contentType: {
    type: String,
    enum: ['Video', 'PDF', 'Text', 'Image', 'Quiz', 'Assignment'],
    required: true
  },
  fileUrl: {
    type: String,
    required: function() {
      
      return ['Video', 'PDF', 'Image'].includes(this.contentType);
    }
  },
  contentData: {
    type: mongoose.Schema.Types.Mixed, 
  },
  size: {
    type: Number, 
    default: 0
  },
  version: {
    type: Number,
    default: 1
  },
  accessPermission: {
    type: String,
    enum: ['Public', 'Enrolled', 'Premium'],
    default: 'Enrolled'
  },
  expiryDate: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.models.DownloadableContent || mongoose.model('DownloadableContent', downloadableContentSchema);
