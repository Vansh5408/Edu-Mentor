const mongoose = require('mongoose');

const aiFeedbackSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'CopilotConversation' },
  messageId: mongoose.Schema.Types.ObjectId, 
  
  rating: { type: Number, enum: [1, -1], required: true }, 
  comments: String
}, { timestamps: true });

module.exports = mongoose.models.AIFeedback || mongoose.model('AIFeedback', aiFeedbackSchema);
