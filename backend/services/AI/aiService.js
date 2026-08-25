const AIConversation = require('../../models/AI/AIConversation');
const AIMessage = require('../../models/AI/AIMessage');
const MockProvider = require('./MockProvider');

const AppError = require('../../utils/AppError');


const getProvider = () => {
  const providerName = process.env.AI_PROVIDER || 'mock';
  if (providerName === 'openai') {
    
  }
  return new MockProvider();
};

const provider = getProvider();

const getConversations = async (studentId) => {
  return await AIConversation.find({ studentRef: studentId, status: 'Active' }).sort({ lastActivityAt: -1 });
};

const getConversationMessages = async (conversationId, studentId) => {
  const conv = await AIConversation.findOne({ _id: conversationId, studentRef: studentId });
  if (!conv) throw new AppError('Conversation not found', 404);
  return await AIMessage.find({ conversationRef: conversationId }).sort({ createdAt: 1 });
};

const sendMessage = async (studentId, content, conversationId = null, contextType = 'General', contextId = null) => {
  let conv;
  
  if (conversationId) {
    conv = await AIConversation.findOne({ _id: conversationId, studentRef: studentId });
    if (!conv) throw new AppError('Conversation not found', 404);
  } else {
    
    const title = content.substring(0, 30) + (content.length > 30 ? '...' : '');
    conv = await AIConversation.create({ studentRef: studentId, title, contextType, contextId });
  }

  // Save User Message
  await AIMessage.create({
    conversationRef: conv._id,
    role: 'user',
    content: content
  });

  
  const history = await AIMessage.find({ conversationRef: conv._id }).sort({ createdAt: 1 }).limit(10);
  const messages = history.map(m => ({ role: m.role, content: m.content }));
  
  
  

  
  const aiResponse = await provider.generateResponse(messages);

  
  const savedAiMsg = await AIMessage.create({
    conversationRef: conv._id,
    role: 'assistant',
    content: aiResponse
  });

  
  conv.lastActivityAt = new Date();
  await conv.save();

  return { conversationId: conv._id, message: savedAiMsg };
};

module.exports = {
  getConversations,
  getConversationMessages,
  sendMessage
};
