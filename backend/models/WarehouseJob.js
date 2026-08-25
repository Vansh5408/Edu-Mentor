const mongoose = require('mongoose');

const warehouseJobSchema = new mongoose.Schema({
  pipelineId: { type: mongoose.Schema.Types.ObjectId, ref: 'DataPipeline' },
  
  jobType: { type: String, enum: ['ETL_Snapshot', 'Data_Archival', 'Metric_Recalculation'], required: true },
  
  status: { type: String, enum: ['Pending', 'Running', 'Completed', 'Failed'], default: 'Pending' },
  
  recordsProcessed: { type: Number, default: 0 },
  errorLogs: [String],
  
  startedAt: Date,
  completedAt: Date
}, { timestamps: true });

module.exports = mongoose.models.WarehouseJob || mongoose.model('WarehouseJob', warehouseJobSchema);
