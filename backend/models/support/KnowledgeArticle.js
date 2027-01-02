const mongoose = require('mongoose');

const knowledgeArticleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  
  category: { type: String, required: true },
  tags: [String],
  
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' }, 
  
  isPublished: { type: Boolean, default: true },
  
  viewCount: { type: Number, default: 0 },
  helpfulVotes: { type: Number, default: 0 },
  unhelpfulVotes: { type: Number, default: 0 }
}, { timestamps: true });

knowledgeArticleSchema.index({ title: 'text', content: 'text', tags: 'text' });

module.exports = mongoose.models.SupportKnowledgeArticle || mongoose.model('SupportKnowledgeArticle', knowledgeArticleSchema);
