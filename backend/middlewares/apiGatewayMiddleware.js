const APIKey = require('../models/APIKey');
const crypto = require('crypto');
const logger = require('../utils/logger');

const apiGatewayMiddleware = async (req, res, next) => {
    
    const apiKeyHeader = req.header('x-api-key');
    if (!apiKeyHeader) {
        return res.status(401).json({ success: false, message: 'Missing x-api-key header' });
    }

    
    const keyHash = crypto.createHash('sha256').update(apiKeyHeader).digest('hex');

    try {
        const keyDoc = await APIKey.findOne({ keyHash, status: 'Active' });
        
        if (!keyDoc) {
            return res.status(403).json({ success: false, message: 'Invalid or revoked API Key' });
        }
        
        if (keyDoc.expiresAt && keyDoc.expiresAt < new Date()) {
            return res.status(403).json({ success: false, message: 'API Key has expired' });
        }

        
        
        if (keyDoc.totalRequests > 10000) {
             return res.status(429).json({ success: false, message: 'Rate limit exceeded' });
        }

        
        APIKey.updateOne({ _id: keyDoc._id }, { 
            $inc: { totalRequests: 1 }, 
            $set: { lastUsedAt: new Date() } 
        }).catch(err => logger.error('Error updating API Key usage', err));

        
        req.apiUser = keyDoc.userId; 
        req.tenantId = keyDoc.tenantId;
        req.apiScopes = keyDoc.scopes;

        next();
    } catch (error) {
        logger.error('API Gateway Error', error);
        res.status(500).json({ success: false, message: 'Internal Gateway Error' });
    }
};

module.exports = apiGatewayMiddleware;
