const mongoose = require('mongoose');

const aiMessageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  
  
  tokensUsed: { type: Number, default: 0 },
  knowledgeReferences: [{ type: mongoose.Schema.Types.ObjectId, ref: 'AIKnowledgeReference' }]
});

const aiConversationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  title: { type: String, default: 'New Conversation' },
  userRoleContext: { type: String, required: true }, 
  
  messages: [aiMessageSchema],
  
  tags: [String],
  isPinned: { type: Boolean, default: false },
  isArchived: { type: Boolean, default: false },
  
  
  totalTokensUsed: { type: Number, default: 0 }
}, { timestamps: true });

aiConversationSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.models.CopilotConversation || mongoose.model('CopilotConversation', aiConversationSchema);
