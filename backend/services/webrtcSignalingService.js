const EventEmitter = require('events');
const logger = require('../utils/logger');

class WebRTCSignalingService extends EventEmitter {
    constructor() {
        super();
    }

    
    handleOffer(sessionId, senderId, targetId, sdpOffer) {
        logger.info(`[WebRTC] Offer from ${senderId} to ${targetId} for session ${sessionId}`);
        
        
        this.emit(`session_${sessionId}:user_${targetId}:offer`, {
            senderId,
            sdpOffer
        });
    }

    
    handleAnswer(sessionId, senderId, targetId, sdpAnswer) {
        logger.info(`[WebRTC] Answer from ${senderId} to ${targetId} for session ${sessionId}`);
        
        this.emit(`session_${sessionId}:user_${targetId}:answer`, {
            senderId,
            sdpAnswer
        });
    }

    
    handleIceCandidate(sessionId, senderId, targetId, candidate) {
        logger.info(`[WebRTC] ICE Candidate from ${senderId} to ${targetId}`);
        
        this.emit(`session_${sessionId}:user_${targetId}:ice-candidate`, {
            senderId,
            candidate
        });
    }
}

module.exports = new WebRTCSignalingService();
