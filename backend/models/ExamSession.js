const mongoose = require('mongoose');

const examSessionSchema = new mongoose.Schema({
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  attemptId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExamAttempt', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  socketId: { type: String }, 
  status: {
    type: String,
    enum: ['initialized', 'active', 'paused', 'disconnected', 'completed'],
    default: 'initialized'
  },
  
  deviceInfo: {
    browser: String,
    os: String,
    userAgent: String,
    ipAddress: String,
    screenResolution: String
  },

  permissions: {
    webcam: { type: Boolean, default: false },
    microphone: { type: Boolean, default: false }
  },
  
  startedAt: { type: Date, default: Date.now },
  lastHeartbeat: { type: Date, default: Date.now },
  completedAt: Date,

  reconnectCount: { type: Number, default: 0 },
  totalDisconnectDuration: { type: Number, default: 0 } 

}, { timestamps: true });

module.exports = mongoose.models.ExamSession || mongoose.model('ExamSession', examSessionSchema);
