const mongoose = require('mongoose');

const semanticEmbeddingSchema = new mongoose.Schema({
  docId: { type: mongoose.Schema.Types.ObjectId, ref: 'IntelligentSearchIndex', required: true, unique: true },
  embedding: { type: [Number], required: true }, 
  modelUsed: { type: String, default: 'text-embedding-ada-002' },
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });




module.exports = mongoose.models.SemanticEmbedding || mongoose.model('SemanticEmbedding', semanticEmbeddingSchema);
