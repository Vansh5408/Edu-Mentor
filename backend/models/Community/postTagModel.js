const mongoose = require('mongoose');

const postTagSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  usageCount: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.models.PostTag || mongoose.model('PostTag', postTagSchema);
