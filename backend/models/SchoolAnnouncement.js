const mongoose = require('mongoose');

const schoolAnnouncementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  
  publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  targetAudience: [{ type: String, enum: ['All', 'Students', 'Teachers', 'Parents'] }],
  targetClasses: [String],
  
  priority: { type: String, enum: ['Normal', 'High', 'Emergency'], default: 'Normal' },
  attachments: [String]
}, { timestamps: true });

module.exports = mongoose.models.SchoolAnnouncement || mongoose.model('SchoolAnnouncement', schoolAnnouncementSchema);
