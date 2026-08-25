const mongoose = require('mongoose');

const integrationCategorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, 
  slug: { type: String, required: true, unique: true },
  description: { type: String },
  icon: { type: String }, 
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.models.IntegrationCategory || mongoose.model('IntegrationCategory', integrationCategorySchema);
