const mongoose = require('mongoose');

const contentProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, 
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  status: {
    type: String,
    enum: ['planning', 'in_progress', 'review', 'published', 'archived'],
    default: 'planning'
  },
  
  
  structure: [{
    type: { type: String, enum: ['module', 'chapter', 'lesson'] },
    title: String,
    referenceId: mongoose.Schema.Types.ObjectId, 
    children: [this] 
  }],
  
  targetAudience: String,
  learningObjectives: [String]
}, { timestamps: true });

module.exports = mongoose.models.ContentProject || mongoose.model('ContentProject', contentProjectSchema);
