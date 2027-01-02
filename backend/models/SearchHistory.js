const mongoose = require('mongoose');

const searchHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  queries: [{
    queryText: String,
    searchedAt: { type: Date, default: Date.now },
    isVoiceQuery: { type: Boolean, default: false }
  }],
  clickedItems: [{
    docId: { type: mongoose.Schema.Types.ObjectId, ref: 'IntelligentSearchIndex' },
    clickedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

searchHistorySchema.index({ userId: 1 });

module.exports = mongoose.models.IntelligentSearchHistory || mongoose.model('IntelligentSearchHistory', searchHistorySchema);
