const mongoose = require('mongoose');

const failoverConfigurationSchema = new mongoose.Schema({
  serviceName: { type: String, required: true, unique: true }, 
  
  primaryEndpoint: { type: String, required: true },
  secondaryEndpoint: { type: String, required: true },
  
  mode: { type: String, enum: ['Active-Passive', 'Active-Active'], default: 'Active-Passive' },
  
  autoFailoverEnabled: { type: Boolean, default: false },
  
  healthCheckUrl: { type: String, required: true },
  failureThreshold: { type: Number, default: 3 }, 
  
  currentActiveEndpoint: { type: String, enum: ['Primary', 'Secondary'], default: 'Primary' },
  
  lastFailoverEvent: { type: Date }
}, { timestamps: true });

module.exports = mongoose.models.FailoverConfiguration || mongoose.model('FailoverConfiguration', failoverConfigurationSchema);
