const mongoose = require('mongoose');

const certificateTemplateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  
  backgroundImageUrl: { type: String },
  primaryColor: { type: String, default: '#0f172a' },
  secondaryColor: { type: String, default: '#3b82f6' },
  fontFamily: { type: String, default: 'Helvetica' },
  
  isActive: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.models.CertificateTemplate || mongoose.model('CertificateTemplate', certificateTemplateSchema);
