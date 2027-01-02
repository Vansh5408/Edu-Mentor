const mongoose = require('mongoose');

const searchQuerySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  queryText: { type: String, required: true },
  detectedIntent: { type: String, enum: ['Learn', 'Practice', 'Find Person', 'General Info', 'Unknown'], default: 'Unknown' },
  filtersApplied: { type: mongoose.Schema.Types.Mixed },
  resultsCount: { type: Number, default: 0 },
  topResultClicked: { type: mongoose.Schema.Types.ObjectId, ref: 'IntelligentSearchIndex' },
  latencyMs: { type: Number },
  language: { type: String, default: 'en' },
  isVoiceQuery: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.models.SearchQuery || mongoose.model('SearchQuery', searchQuerySchema);
