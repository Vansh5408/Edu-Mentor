const mongoose = require('mongoose');

const authorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  bio: {
    type: String,
    trim: true
  },
  socialLinks: {
    twitter: String,
    linkedin: String,
    website: String,
    github: String
  }
}, { timestamps: true });

module.exports = mongoose.models.Author || mongoose.model('Author', authorSchema);
