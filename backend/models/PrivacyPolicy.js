const mongoose = require('mongoose');

const privacyPolicySchema = new mongoose.Schema({
  title: { type: String, required: true },
  version: { type: String, required: true },
  content: { type: String, required: true },
  type: { type: String, enum: ['Terms of Service', 'Privacy Policy', 'Cookie Policy', 'Data Processing Agreement', 'AI Usage Policy'], required: true },
  status: { type: String, enum: ['Draft', 'Published', 'Archived'], default: 'Draft' },
  publishedAt: { type: Date },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.models.PrivacyPolicy || mongoose.model('PrivacyPolicy', privacyPolicySchema);
