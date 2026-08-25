const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  content: { type: String, required: true },
  
  type: { type: String, enum: ['Text', 'Image', 'Document', 'System'], default: 'Text' },
  
  attachments: [{
    fileUrl: String,
    fileName: String,
    fileSize: Number,
    mimeType: String
  }],
  
  replyTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  
  reactions: [{
    emoji: String,
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  
  isPinned: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },
  isEdited: { type: Boolean, default: false }
}, { timestamps: true });

messageSchema.index({ conversationId: 1, createdAt: -1 });

module.exports = mongoose.models.Message || mongoose.model('Message', messageSchema);
