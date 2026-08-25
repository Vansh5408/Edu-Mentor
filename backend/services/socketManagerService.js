const EventEmitter = require('events');
const Message = require('../models/communication/Message');
const Conversation = require('../models/communication/Conversation');
const logger = require('../utils/logger');

class SocketManagerService extends EventEmitter {
    constructor() {
        super();
        
        
        this.activeConnections = new Map(); 
    }

    
    registerConnection(userId, socketId) {
        this.activeConnections.set(userId, socketId);
        logger.info(`User ${userId} connected via Socket (ID: ${socketId})`);
    }

    
    async broadcastMessage(conversationId, messageData) {
        try {
            const conversation = await Conversation.findById(conversationId);
            if (!conversation) return;

            
            this.emit(`conversation_${conversationId}:new_message`, messageData);
            
            
            logger.info(`Broadcasted message to conversation ${conversationId}`);
        } catch (error) {
            logger.error('Failed to broadcast message', error);
        }
    }

    
    emitTyping(conversationId, userId, isTyping) {
        this.emit(`conversation_${conversationId}:typing`, { userId, isTyping });
    }
}

module.exports = new SocketManagerService();
