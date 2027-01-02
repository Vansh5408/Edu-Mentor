const mongoose = require('mongoose');

const searchIndexSchema = new mongoose.Schema({
  docType: { type: String, enum: ['Course', 'Lesson', 'Video', 'Book', 'Question', 'Assignment', 'User', 'Community', 'Document'], required: true },
  docId: { type: mongoose.Schema.Types.ObjectId, required: true }, 
  title: { type: String, required: true },
  description: { type: String },
  keywords: [{ type: String }],
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' },
  status: { type: String, enum: ['Active', 'Draft', 'Archived'], default: 'Active' },
  metadata: { type: mongoose.Schema.Types.Mixed }, 
  popularityScore: { type: Number, default: 0 },
  qualityScore: { type: Number, default: 0 }
}, { timestamps: true });


searchIndexSchema.index({ title: 'text', description: 'text', keywords: 'text' });
searchIndexSchema.index({ docType: 1, docId: 1 }, { unique: true });

module.exports = mongoose.models.IntelligentSearchIndex || mongoose.model('IntelligentSearchIndex', searchIndexSchema);
