const mongoose = require('mongoose');

const serviceStatusSchema = new mongoose.Schema({
  serviceName: { type: String, required: true, unique: true }, 
  
  currentStatus: { type: String, enum: ['Operational', 'Degraded Performance', 'Partial Outage', 'Major Outage', 'Under Maintenance'], default: 'Operational' },
  
  lastUpdated: { type: Date, default: Date.now },
  
  dependencyType: { type: String, enum: ['Internal', 'External_API', 'Database', 'Cache', 'Storage'] },
  
  uptimePercentage: { type: Number, default: 100.00 }
}, { timestamps: true });

module.exports = mongoose.models.ServiceStatus || mongoose.model('ServiceStatus', serviceStatusSchema);
