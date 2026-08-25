const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  
  severity: { type: String, enum: ['SEV-1', 'SEV-2', 'SEV-3', 'SEV-4'], required: true },
  status: { type: String, enum: ['Investigating', 'Identified', 'Monitoring', 'Resolved'], default: 'Investigating' },
  
  impactedServices: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ServiceStatus' }],
  
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  
  timeline: [{
    timestamp: { type: Date, default: Date.now },
    statusUpdate: String,
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  
  postmortem: {
    rootCause: String,
    resolutionNotes: String,
    preventativeActions: String
  },
  
  startedAt: { type: Date, default: Date.now },
  resolvedAt: Date
}, { timestamps: true });

module.exports = mongoose.models.Incident || mongoose.model('Incident', incidentSchema);
