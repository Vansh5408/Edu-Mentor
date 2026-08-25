const mongoose = require('mongoose');

const systemHealthSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  
  overallStatus: { type: String, enum: ['Healthy', 'Degraded', 'Down', 'Maintenance'], required: true },
  
  components: {
    database: { status: String, latencyMs: Number, lastChecked: Date },
    cache: { status: String, latencyMs: Number, lastChecked: Date },
    authService: { status: String, latencyMs: Number, lastChecked: Date },
    aiService: { status: String, latencyMs: Number, lastChecked: Date },
    storage: { status: String, latencyMs: Number, lastChecked: Date },
    integrationHub: { status: String, latencyMs: Number, lastChecked: Date }
  }
}, { 
  timeseries: {
    timeField: 'timestamp',
    granularity: 'minutes'
  }
});

module.exports = mongoose.models.SystemHealth || mongoose.model('SystemHealth', systemHealthSchema);
