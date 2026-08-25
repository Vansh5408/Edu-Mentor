const crypto = require('crypto');

class StorageService {
    async generateDownloadUrl(contentItem, user) {
    
    
    
    
    
    
    
    
    
    const expiresAt = Date.now() + 3600000; 
    const tokenPayload = `${user._id}:${contentItem._id}:${expiresAt}`;
    
    
    const signature = crypto
      .createHmac('sha256', process.env.JWT_SECRET || 'fallback_secret')
      .update(tokenPayload)
      .digest('hex');
      
    const secureToken = Buffer.from(JSON.stringify({
      u: user._id,
      c: contentItem._id,
      e: expiresAt,
      s: signature
    })).toString('base64');
    
    
    const baseUrl = contentItem.fileUrl || `/api/v1/content/stream/${contentItem._id}`;
    return `${baseUrl}?token=${secureToken}`;
  }

    validateSecureToken(tokenStr) {
    try {
      const decoded = JSON.parse(Buffer.from(tokenStr, 'base64').toString('utf8'));
      
      
      if (Date.now() > decoded.e) {
        return { valid: false, error: 'Token expired' };
      }
      
      
      const expectedPayload = `${decoded.u}:${decoded.c}:${decoded.e}`;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.JWT_SECRET || 'fallback_secret')
        .update(expectedPayload)
        .digest('hex');
        
      if (crypto.timingSafeEqual(Buffer.from(decoded.s), Buffer.from(expectedSignature))) {
        return { valid: true, userId: decoded.u, contentId: decoded.c };
      }
      
      return { valid: false, error: 'Invalid signature' };
    } catch (error) {
      return { valid: false, error: 'Malformed token' };
    }
  }
}

module.exports = new StorageService();
