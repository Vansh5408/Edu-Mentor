const mongoose = require('mongoose');

const virtualClassroomSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, 
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  settings: {
    muteOnEntry: { type: Boolean, default: true },
    waitingRoom: { type: Boolean, default: false },
    allowScreenShare: { type: Boolean, default: true },
    allowChat: { type: Boolean, default: true },
    autoRecord: { type: Boolean, default: false }
  },
  
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.VirtualClassroom || mongoose.model('VirtualClassroom', virtualClassroomSchema);
