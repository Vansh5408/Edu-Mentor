const mongoose = require('mongoose');

const aiKnowledgeReferenceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  sourceType: { type: String, enum: ['Lesson', 'Policy', 'External', 'Database'], required: true },
  sourceId: String, 
  url: String, 
  
  contentSnippet: String
}, { timestamps: true });

module.exports = mongoose.models.AIKnowledgeReference || mongoose.model('AIKnowledgeReference', aiKnowledgeReferenceSchema);
