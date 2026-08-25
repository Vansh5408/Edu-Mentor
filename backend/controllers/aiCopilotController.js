const AIConversation = require('../models/AIConversation');
const AIPromptTemplate = require('../models/AIPromptTemplate');
const AIUsage = require('../models/AIUsage');
const llmProviderService = require('../services/llmProviderService');
const promptManagerService = require('../services/promptManagerService');
const workflowEngineService = require('../services/workflowEngineService');

exports.streamChat = async (req, res, next) => {
    try {
        const { message, conversationId, contextData } = req.body;
        
        let conversation;
        if (conversationId) {
            conversation = await AIConversation.findById(conversationId);
        }
        
        if (!conversation) {
            conversation = new AIConversation({
                userId: req.user._id,
                tenantId: req.tenant?._id,
                userRoleContext: req.user.role,
                title: message.substring(0, 30) + '...'
            });
        }

        
        conversation.messages.push({ role: 'user', content: message });
        await conversation.save();

        
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        
        const promptMessages = await promptManagerService.buildPrompt(message, req.user.role, contextData);

        let fullResponse = '';
        const stream = llmProviderService.streamChatCompletion(promptMessages, { roleContext: req.user.role });

        for await (const chunk of stream) {
            fullResponse += chunk;
            // Send chunk to client
            res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
        }

        // Save AI response
        conversation.messages.push({ role: 'assistant', content: fullResponse });
        await conversation.save();

        
        res.write(`data: ${JSON.stringify({ _done: true, conversationId: conversation._id })}\n\n`);
        res.end();

    } catch (error) { 
        res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
        res.end();
    }
};

exports.getConversations = async (req, res, next) => {
    try {
        const conversations = await AIConversation.find({ userId: req.user._id })
            .select('-messages')
            .sort({ updatedAt: -1 });
        res.status(200).json({ success: true, data: conversations });
    } catch (error) { next(error); }
};

exports.getConversationDetails = async (req, res, next) => {
    try {
        const conversation = await AIConversation.findById(req.params.id);
        res.status(200).json({ success: true, data: conversation });
    } catch (error) { next(error); }
};

exports.executeTask = async (req, res, next) => {
    try {
        const { taskType, payload } = req.body;
        const task = await workflowEngineService.queueTask(req.user._id, req.tenant?._id, taskType, payload);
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
        const usage = await AIUsage.find({ userId: req.user._id }).sort({ date: -1 }).limit(30);
        res.status(200).json({ success: true, data: usage });
    } catch (error) { next(error); }
};
