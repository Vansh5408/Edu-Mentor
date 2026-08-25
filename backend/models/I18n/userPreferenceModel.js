const mongoose = require('mongoose');

const userPreferenceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    unique: true,
    refPath: 'userModel'
  },
  userModel: {
    type: String,
    enum: ['Student', 'Teacher', 'Admin', 'Parent'],
    required: true
  },
  preferredLanguage: {
    type: String,
    default: 'en'
  },
  accessibility: {
    highContrast: {
      type: Boolean,
      default: false
    },
    fontSize: {
      type: String,
      enum: ['small', 'medium', 'large', 'xlarge'],
      default: 'medium'
    },
    reducedMotion: {
      type: Boolean,
      default: false
    },
    screenReaderOptimized: {
      type: Boolean,
      default: false
    }
  },
  captionSettings: {
    showCaptions: {
      type: Boolean,
      default: false
    },
    captionLanguage: {
      type: String,
      default: 'en'
    }
  }
}, { timestamps: true });

module.exports = mongoose.models.UserPreference || mongoose.model('UserPreference', userPreferenceSchema);
