const mongoose = require('mongoose');

const searchPreferenceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'userModel',
    required: true,
    unique: true
  },
  userModel: {
    type: String,
    required: true,
    enum: ['Student', 'Teacher', 'Admin', 'Parent']
  },
  preferredSubjects: [{
    type: String
  }],
  preferredClasses: [{
    type: String
  }],
  preferredLanguage: {
    type: String,
    default: 'English'
  },
  weakSubjects: [{
    type: String
  }],
  strongSubjects: [{
    type: String
  }]
}, { timestamps: true });

module.exports = mongoose.models.SearchPreference || mongoose.model('SearchPreference', searchPreferenceSchema);
