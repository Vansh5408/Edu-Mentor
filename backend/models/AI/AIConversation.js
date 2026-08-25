const mongoose = require('mongoose');

const aiConversationSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  title: { type: String, default: 'New Conversation' },
  contextType: { type: String, enum: ['General', 'Course', 'Chapter', 'Lesson', 'Quiz', 'Assignment'], default: 'General' },
  contextId: { type: mongoose.Schema.Types.ObjectId }, 
  
  status: { type: String, enum: ['Active', 'Archived'], default: 'Active' },
  
  lastActivityAt: { type: Date, default: Date.now }
}, { timestamps: true });

aiConversationSchema.index({ studentRef: 1, lastActivityAt: -1 });

module.exports = mongoose.models.AIConversation || mongoose.model('AIConversation', aiConversationSchema);
