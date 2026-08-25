const mongoose = require('mongoose');

const questionTagSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true, lowercase: true }
}, { timestamps: true });

module.exports = mongoose.models.QuestionTag || mongoose.model('QuestionTag', questionTagSchema);
