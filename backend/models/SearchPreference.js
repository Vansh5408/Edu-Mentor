const mongoose = require('mongoose');

const searchPreferenceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  preferredLanguages: [{ type: String, default: ['en'] }],
  contentPreferences: [{ type: String, enum: ['Video', 'Text', 'Quiz', 'Interactive'] }],
  difficultyBias: { type: String, enum: ['Easy', 'Medium', 'Hard', 'Auto'], default: 'Auto' },
  safeSearchEnabled: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.IntelligentSearchPreference || mongoose.model('IntelligentSearchPreference', searchPreferenceSchema);
