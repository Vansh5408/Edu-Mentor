const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  
  audience: { 
    type: String, 
    enum: ['All', 'Students', 'Teachers', 'Specific Course'], 
    default: 'All' 
  },
  targetCourse: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, 
  
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date },
  
  isPinned: { type: Boolean, default: false },
  status: { type: String, enum: ['Active', 'Archived', 'Draft'], default: 'Active' },
  
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

announcementSchema.index({ audience: 1, status: 1 });

module.exports = mongoose.models.Announcement || mongoose.model('Announcement', announcementSchema);
