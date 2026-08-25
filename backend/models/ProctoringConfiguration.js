const mongoose = require('mongoose');

const proctoringConfigurationSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' }, 
  
  requireFullscreen: { type: Boolean, default: true },
  requireWebcam: { type: Boolean, default: false },
  requireMicrophone: { type: Boolean, default: false },
  
  allowReconnect: { type: Boolean, default: true },
  
  thresholds: {
    maxTabSwitches: { type: Number, default: 3 },
    maxDisconnectDuration: { type: Number, default: 300 }, 
    warningThreshold: { type: Number, default: 2 } 
  },
  
  autoSubmitRules: {
    onMaxTabSwitches: { type: Boolean, default: true },
    onMaxDisconnect: { type: Boolean, default: true }
  }
}, { timestamps: true });

module.exports = mongoose.models.ProctoringConfiguration || mongoose.model('ProctoringConfiguration', proctoringConfigurationSchema);
