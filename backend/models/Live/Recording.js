const mongoose = require('mongoose');

const recordingSchema = new mongoose.Schema({
  liveClassRef: { type: mongoose.Schema.Types.ObjectId, ref: 'LiveClass', required: true },
  
  recordingUrl: { type: String, required: true },
  storageProvider: { type: String, default: 'Cloudinary' },
  durationSeconds: { type: Number },
  
  status: { type: String, enum: ['Processing', 'Available', 'Archived'], default: 'Processing' }
}, { timestamps: true });

module.exports = mongoose.models.Recording || mongoose.model('Recording', recordingSchema);
