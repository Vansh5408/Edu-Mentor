const mongoose = require('mongoose');

const aiMessageSchema = new mongoose.Schema({
  conversationRef: { type: mongoose.Schema.Types.ObjectId, ref: 'AIConversation', required: true },
  
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  
  isPinned: { type: Boolean, default: false },
  
  metadata: {
    tokensUsed: { type: Number },
    processingTimeMs: { type: Number },
    modelUsed: { type: String }
  }
}, { timestamps: true });

aiMessageSchema.index({ conversationRef: 1, createdAt: 1 });

module.exports = mongoose.models.AIMessage || mongoose.model('AIMessage', aiMessageSchema);
