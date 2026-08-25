const mongoose = require('mongoose');

const languageSchema = new mongoose.Schema({
  name: {
    type: String, 
    required: true,
    unique: true
  },
  code: {
    type: String, 
    required: true,
    unique: true
  },
  nativeName: {
    type: String, 
    required: true
  },
  direction: {
    type: String,
    enum: ['ltr', 'rtl'],
    default: 'ltr'
  },
  status: {
    type: String,
    enum: ['Active', 'Beta', 'Inactive'],
    default: 'Active'
  }
}, { timestamps: true });

module.exports = mongoose.models.Language || mongoose.model('Language', languageSchema);
