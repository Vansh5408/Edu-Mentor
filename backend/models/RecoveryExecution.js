const mongoose = require('mongoose');

const recoveryExecutionSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'DisasterRecoveryPlan' },
  incidentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident' }, 
  snapshotId: { type: mongoose.Schema.Types.ObjectId, ref: 'BackupSnapshot' }, 
  
  type: { type: String, enum: ['Test', 'Real Disaster', 'Routine Restore'], required: true },
  
  status: { type: String, enum: ['In Progress', 'Completed', 'Failed', 'Aborted'], default: 'In Progress' },
  
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
  
  metrics: {
    rtoAchievedMinutes: Number, 
    rpoAchievedMinutes: Number, 
    dataRestoredBytes: Number
  },
  
  executedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  logs: [{
    timestamp: { type: Date, default: Date.now },
    message: String,
    level: { type: String, enum: ['Info', 'Warning', 'Error'] }
  }]
}, { timestamps: true });

module.exports = mongoose.models.RecoveryExecution || mongoose.model('RecoveryExecution', recoveryExecutionSchema);
