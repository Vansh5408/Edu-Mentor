const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  category: { type: String, enum: ['Academic', 'Participation', 'Skill', 'Special'], default: 'Academic' },
  
  imageUrl: { type: String },
  criteria: { type: String, required: true },
  
  status: { type: String, enum: ['Active', 'Draft', 'Archived'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.models.Badge || mongoose.model('Badge', badgeSchema);
