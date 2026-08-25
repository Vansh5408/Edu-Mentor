const aiService = require('../services/AI/aiService');
const responseFormatter = require('../utils/responseFormatter');
const AppError = require('../utils/AppError');

const getConversations = async (req, res) => {
  const conversations = await aiService.getConversations(req.user.id);
  res.status(200).json(responseFormatter.success('Conversations fetched', conversations));
};

const getConversationDetails = async (req, res) => {
  const messages = await aiService.getConversationMessages(req.params.id, req.user.id);
  res.status(200).json(responseFormatter.success('Messages fetched', messages));
};

const sendMessage = async (req, res) => {
  const { content, conversationId, contextType, contextId } = req.body;
  if (!content) throw new AppError('Message content is required', 400);

  const result = await aiService.sendMessage(req.user.id, content, conversationId, contextType, contextId);
  res.status(200).json(responseFormatter.success('Message sent', result));
};


const generateStudyPlan = async (req, res) => {
  res.status(200).json(responseFormatter.success('Study plan generated (mocked)', {}));
};

const generateRevisionNotes = async (req, res) => {
  res.status(200).json(responseFormatter.success('Notes generated (mocked)', {}));
};

module.exports = {
  getConversations,
  getConversationDetails,
  sendMessage,
  generateStudyPlan,
  generateRevisionNotes
};
