const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'MeetingSession', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  joinTime: { type: Date, default: Date.now },
  leaveTime: Date,
  
  role: { type: String, enum: ['Host', 'Co-Host', 'Attendee'], default: 'Attendee' },
  
  hardwareState: {
    audioEnabled: { type: Boolean, default: false },
    videoEnabled: { type: Boolean, default: false },
    screenSharing: { type: Boolean, default: false }
  }
}, { timestamps: true });

module.exports = mongoose.models.Participant || mongoose.model('Participant', participantSchema);
