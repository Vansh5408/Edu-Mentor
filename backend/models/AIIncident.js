const mongoose = require('mongoose');

const aiIncidentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIService' },
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIRequest' }, 
  severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  status: { type: String, enum: ['Open', 'Investigating', 'Resolved', 'Closed'], default: 'Open' },
  incidentType: { type: String, enum: ['Hallucination', 'Safety Breach', 'Performance Degradation', 'Outage', 'Cost Spike'] },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolutionNotes: { type: String }
}, { timestamps: true });

module.exports = mongoose.models.AIIncident || mongoose.model('AIIncident', aiIncidentSchema);
