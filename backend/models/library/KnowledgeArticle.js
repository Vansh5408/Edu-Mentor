const mongoose = require('mongoose');

const knowledgeArticleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true }, 
  
  category: { type: String, enum: ['Concept Explanation', 'FAQ', 'Study Guide', 'Documentation'], required: true },
  
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  tags: [String],
  
  isPublished: { type: Boolean, default: true },
  viewCount: { type: Number, default: 0 }
}, { timestamps: true });

knowledgeArticleSchema.index({ title: 'text', content: 'text', tags: 'text' });

module.exports = mongoose.models.KnowledgeArticle || mongoose.model('KnowledgeArticle', knowledgeArticleSchema);
