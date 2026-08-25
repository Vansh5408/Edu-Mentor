const mongoose = require('mongoose');

const aiServiceSchema = new mongoose.Schema({
  serviceName: { type: String, required: true, unique: true }, 
  description: { type: String },
  primaryModelId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIModel', required: true },
  fallbackModelId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIModel' },
  status: { type: String, enum: ['Operational', 'Degraded', 'Maintenance', 'Disabled'], default: 'Operational' },
  version: { type: String, default: '1.0.0' },
  defaultParameters: {
    temperature: { type: Number, default: 0.7 },
    maxTokens: { type: Number, default: 1024 },
    topP: { type: Number, default: 1 }
  },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } 
}, { timestamps: true });

module.exports = mongoose.models.AIService || mongoose.model('AIService', aiServiceSchema);
