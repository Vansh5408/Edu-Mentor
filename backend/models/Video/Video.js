const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  lessonRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
  videoUrl: { type: String, required: true }, 
  thumbnailUrl: { type: String },
  duration: { type: Number, default: 0 }, 
  quality: { type: String, enum: ['Auto', '720p', '1080p'], default: 'Auto' },
  storageProvider: { type: String, enum: ['Cloudinary', 'External'], default: 'External' }
}, { timestamps: true });

videoSchema.index({ lessonRef: 1 });

module.exports = mongoose.models.Video || mongoose.model('Video', videoSchema);
