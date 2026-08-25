const mongoose = require('mongoose');

const proctoringEventSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExamSession', required: true },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  eventType: {
    type: String,
    enum: [
      'heartbeat',
      'tab_switch',
      'fullscreen_exit',
      'window_blur',
      'window_focus',
      'resize',
      'copy_attempt',
      'paste_attempt',
      'network_offline',
      'network_online',
      'media_stream_lost'
    ],
    required: true
  },
  
  timestamp: { type: Date, default: Date.now },
  
  metadata: {
    type: mongoose.Schema.Types.Mixed 
  }
}, { timestamps: true });


proctoringEventSchema.index({ sessionId: 1, timestamp: -1 });

module.exports = mongoose.models.ProctoringEvent || mongoose.model('ProctoringEvent', proctoringEventSchema);
