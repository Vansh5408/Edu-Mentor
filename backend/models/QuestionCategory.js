const mongoose = require('mongoose');

const questionCategorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: String,
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'QuestionCategory' }
}, { timestamps: true });

module.exports = mongoose.models.QuestionCategory || mongoose.model('QuestionCategory', questionCategorySchema);
