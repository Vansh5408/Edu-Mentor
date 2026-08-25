const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  type: { type: String, enum: ['Direct', 'Group', 'Course', 'Class'], required: true },
  
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  admins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], 
  
  title: String, 
  description: String,
  avatarUrl: String,
  
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' }, 
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  lastMessageAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

conversationSchema.index({ participants: 1 });
conversationSchema.index({ tenantId: 1 });

module.exports = mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema);
