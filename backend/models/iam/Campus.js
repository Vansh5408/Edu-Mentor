const mongoose = require('mongoose');

const campusSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  name: { type: String, required: true },
  
  location: {
      address: String,
      city: String,
      country: String,
      timezone: String
  },
  
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.models.Campus || mongoose.model('Campus', campusSchema);
