const mongoose = require('mongoose');

const businessEventSchema = new mongoose.Schema({
  eventName: { type: String, required: true, unique: true }, 
  description: { type: String },
  category: { type: String },
  payloadSchema: { type: mongoose.Schema.Types.Mixed }, 
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.BusinessEvent || mongoose.model('BusinessEvent', businessEventSchema);
