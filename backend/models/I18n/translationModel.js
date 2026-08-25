const mongoose = require('mongoose');

const translationSchema = new mongoose.Schema({
  key: {
    type: String, 
    required: true
  },
  language: {
    type: String, 
    required: true
  },
  value: {
    type: String, 
    required: true
  },
  module: {
    type: String, 
    required: true
  },
  status: {
    type: String,
    enum: ['Draft', 'Approved', 'Rejected'],
    default: 'Approved'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'userModel'
  },
  userModel: {
    type: String,
    enum: ['Admin', 'Teacher']
  }
}, { timestamps: true });


translationSchema.index({ key: 1, language: 1 }, { unique: true });

module.exports = mongoose.models.Translation || mongoose.model('Translation', translationSchema);
