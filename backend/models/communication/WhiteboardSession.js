const mongoose = require('mongoose');

const whiteboardSessionSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'MeetingSession', required: true },
  
  strokes: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    path: String, 
    color: String,
    width: Number,
    timestamp: Date
  }],
  
  
  snapshotUrl: String
}, { timestamps: true });

module.exports = mongoose.models.WhiteboardSession || mongoose.model('WhiteboardSession', whiteboardSessionSchema);
