const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    trim: true
  },
  class: {
    type: String, 
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  image: {
    type: String, 
    default: null
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: 5
  },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'published'
  }
}, { timestamps: true });

module.exports = mongoose.models.Testimonial || mongoose.model('Testimonial', testimonialSchema);
