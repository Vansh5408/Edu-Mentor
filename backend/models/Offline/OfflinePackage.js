const mongoose = require('mongoose');

const offlinePackageSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  chapters: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chapter'
  }],
  totalSize: {
    type: Number,
    default: 0
  },
  version: {
    type: Number,
    default: 1
  },
  status: {
    type: String,
    enum: ['Active', 'Deprecated'],
    default: 'Active'
  }
}, {
  timestamps: true
});

module.exports = mongoose.models.OfflinePackage || mongoose.model('OfflinePackage', offlinePackageSchema);
