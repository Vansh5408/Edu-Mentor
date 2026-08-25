const mongoose = require('mongoose');

const maintenanceWindowSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  
  impactedServices: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ServiceStatus' }],
  
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  
  status: { type: String, enum: ['Scheduled', 'In Progress', 'Completed', 'Canceled'], default: 'Scheduled' }
}, { timestamps: true });

module.exports = mongoose.models.MaintenanceWindow || mongoose.model('MaintenanceWindow', maintenanceWindowSchema);
