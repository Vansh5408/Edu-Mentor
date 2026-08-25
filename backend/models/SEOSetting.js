const mongoose = require('mongoose');

const seoSettingSchema = new mongoose.Schema({
  pageRoute: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    description: 'The frontend route this SEO setting applies to, e.g., /, /about, /contact, or global for site-wide settings'
  },
  title: {
    type: String,
    trim: true
  },
  metaDescription: {
    type: String,
    trim: true
  },
  keywords: [{
    type: String,
    trim: true
  }],
  openGraph: {
    title: String,
    description: String,
    image: String,
    type: { type: String, default: 'website' }
  },
  twitterCard: {
    cardType: { type: String, default: 'summary_large_image' },
    title: String,
    description: String,
    image: String,
    site: String
  },
  canonicalUrl: {
    type: String,
    trim: true
  },
  robots: {
    type: String,
    default: 'index, follow'
  },
  structuredData: {
    type: mongoose.Schema.Types.Mixed, 
    default: {}
  }
}, { timestamps: true });

module.exports = mongoose.models.SEOSetting || mongoose.model('SEOSetting', seoSettingSchema);
