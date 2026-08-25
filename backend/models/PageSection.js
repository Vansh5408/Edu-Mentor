const mongoose = require('mongoose');

const pageSectionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['hero', 'features', 'courses_preview', 'testimonials', 'statistics', 'teachers', 'pricing', 'faq', 'cta', 'custom_html', 'rich_text'],
    required: true
  },
  content: {
    type: mongoose.Schema.Types.Mixed, 
    default: {}
  },
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.models.PageSection || mongoose.model('PageSection', pageSectionSchema);
