const mongoose = require('mongoose');

const libraryResourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  
  type: { 
    type: String, 
    enum: ['E-Book', 'PDF Notes', 'Video Lecture', 'Recorded Class', 'Question Paper', 'Assignment', 'Flashcards', 'Teacher Resource'],
    required: true
  },
  
  author: String,
  creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  
  subject: String,
  classLevel: String,
  chapter: String,
  language: { type: String, default: 'English' },
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'All Levels'] },
  tags: [String],
  
  
  fileUrl: { type: String, required: true },
  thumbnailUrl: String,
  mimeType: String,
  sizeBytes: Number,
  durationSeconds: Number, 
  
  
  accessLevel: { type: String, enum: ['Public', 'Institute Only', 'Enrolled Only', 'Premium'], default: 'Institute Only' },
  
  
  viewCount: { type: Number, default: 0 },
  downloadCount: { type: Number, default: 0 },
  averageRating: { type: Number, default: 0 },
  
  isActive: { type: Boolean, default: true }
}, { timestamps: true });


libraryResourceSchema.index({ title: 'text', description: 'text', tags: 'text', subject: 'text' });
libraryResourceSchema.index({ tenantId: 1, type: 1, subject: 1 });

module.exports = mongoose.models.LibraryResource || mongoose.model('LibraryResource', libraryResourceSchema);
