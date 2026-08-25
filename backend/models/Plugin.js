const mongoose = require('mongoose');

const pluginSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  version: { type: String, required: true },
  
  developer: {
    name: String,
    website: String
  },
  
  categories: [String],
  isFeatured: { type: Boolean, default: false },
  
  
  uiHooks: [{
    location: String, 
    componentUrl: String
  }],
  
  
  requestedPermissions: [String],
  
  status: { type: String, enum: ['Pending Review', 'Published', 'Deprecated'], default: 'Pending Review' }
}, { timestamps: true });

module.exports = mongoose.models.Plugin || mongoose.model('Plugin', pluginSchema);
