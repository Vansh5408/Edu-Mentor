const mongoose = require('mongoose');


const personalizationEventSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  eventType: { type: String, required: true }, 
  
  subject: String,
  topic: String,
  
  durationSeconds: Number,
  successMetric: Number, 
  
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

personalizationEventSchema.index({ userId: 1, eventType: 1 });

module.exports = mongoose.models.PersonalizationEvent || mongoose.model('PersonalizationEvent', personalizationEventSchema);
