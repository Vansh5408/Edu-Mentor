const mongoose = require('mongoose');

const studentLevelSchema = new mongoose.Schema({
  levelNumber: { type: Number, required: true, unique: true },
  name: { type: String, required: true }, 
  
  xpRequired: { type: Number, required: true },
  
  iconUrl: { type: String },
  colorHex: { type: String, default: '#3B82F6' } 
}, { timestamps: true });

module.exports = mongoose.models.StudentLevel || mongoose.model('StudentLevel', studentLevelSchema);
