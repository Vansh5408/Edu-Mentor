const mongoose = require('mongoose');
const AIConversation = require('../models/AIConversation');
const AIPromptTemplate = require('../models/AIPromptTemplate');
const AIUsage = require('../models/AIUsage');
const llmProviderService = require('../services/llmProviderService');
const promptManagerService = require('../services/promptManagerService');
const workflowEngineService = require('../services/workflowEngineService');
const logger = require('../utils/logger');

exports.streamChat = async (req, res, next) => {
    try {
        const { message, conversationId, contextData } = req.body || {};

        if (typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({ success: false, message: 'message must be a non-empty string' });
        }
        const trimmedMessage = message.trim();

        const tenantId = req.tenant?._id;
        let conversation = null;
        if (conversationId) {
            if (!mongoose.Types.ObjectId.isValid(conversationId)) {
                return res.status(400).json({ success: false, message: 'Invalid conversationId' });
            }
            const convoQuery = { _id: conversationId, userId: req.user._id };
            if (tenantId) convoQuery.tenantId = tenantId;
            conversation = await AIConversation.findOne(convoQuery);
            if (!conversation) {
                return res.status(404).json({ success: false, message: 'Conversation not found' });
            }
        } else {
            conversation = new AIConversation({
                userId: req.user._id,
                tenantId,
                userRoleContext: req.user.role,
                title: trimmedMessage.substring(0, 30) + (trimmedMessage.length > 30 ? '...' : '')
            });
        }

        conversation.messages.push({ role: 'user', content: trimmedMessage });
        await conversation.save();

        const safeContextData = contextData && typeof contextData === 'object' ? contextData : {};
        const promptMessages = await promptManagerService.buildPrompt(trimmedMessage, req.user.role, safeContextData);

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        if (typeof res.flushHeaders === 'function') res.flushHeaders();

        let fullResponse = '';
        const stream = llmProviderService.streamChatCompletion(promptMessages, { roleContext: req.user.role });

        for await (const chunk of stream) {
            fullResponse += chunk;
            res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
        }

        conversation.messages.push({ role: 'assistant', content: fullResponse });
        await conversation.save();

        res.write(`data: ${JSON.stringify({ _done: true, conversationId: conversation._id })}\n\n`);
        res.end();
    } catch (error) {
        logger.error('AI Copilot streamChat error:', error);
        if (!res.headersSent) {
            return next(error);
        }
        res.write(`data: ${JSON.stringify({ error: 'Failed to generate AI response.' })}\n\n`);
        res.end();
    }
};

exports.getConversations = async (req, res, next) => {
    try {
        const query = { userId: req.user._id };
        if (req.tenant?._id) query.tenantId = req.tenant._id;

        const conversations = await AIConversation.find(query)
            .select('-messages')
            .sort({ updatedAt: -1 });
        res.status(200).json({ success: true, data: conversations });
    } catch (error) { next(error); }
};

exports.getConversationDetails = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid conversation ID' });
        }
        const query = { _id: req.params.id, userId: req.user._id };
        if (req.tenant?._id) query.tenantId = req.tenant._id;

        const conversation = await AIConversation.findOne(query);
        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Conversation not found' });
        }
        res.status(200).json({ success: true, data: conversation });
    } catch (error) { next(error); }
};

exports.executeTask = async (req, res, next) => {
    try {
        const { taskType, payload } = req.body || {};
        if (typeof taskType !== 'string' || !taskType.trim()) {
            return res.status(400).json({ success: false, message: 'taskType is required' });
        }
        const task = await workflowEngineService.queueTask(req.user._id, req.tenant?._id, taskType.trim(), payload);
        res.status(202).json({ success: true, data: task });
    } catch (error) { next(error); }
};

exports.getPrompts = async (req, res, next) => {
    try {
        const prompts = await AIPromptTemplate.find({
            $or: [{ targetRole: 'All' }, { targetRole: req.user.role }]
        });
        res.status(200).json({ success: true, data: prompts });
    } catch (error) { next(error); }
};

exports.getUsage = async (req, res, next) => {
    try {
        const query = { userId: req.user._id };
        if (req.tenant?._id) query.tenantId = req.tenant._id;

        const usage = await AIUsage.find(query).sort({ date: -1 }).limit(30);
        res.status(200).json({ success: true, data: usage });
    } catch (error) { next(error); }
};
