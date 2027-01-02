const crypto = require('crypto');

class StorageService {
  constructor() {
    this._ephemeralSecret = null;
  }

  getSigningSecret() {
    const envSecret = process.env.OFFLINE_TOKEN_SECRET || process.env.JWT_SECRET;
    if (envSecret) {
      return envSecret;
    }

    if (process.env.NODE_ENV === 'production') {
      throw new Error('OFFLINE_TOKEN_SECRET or JWT_SECRET must be configured in production');
    }

    if (!this._ephemeralSecret) {
      this._ephemeralSecret = crypto.randomBytes(32).toString('hex');
    }
    return this._ephemeralSecret;
  }

  async generateDownloadUrl(contentItem, user) {
    const expiresAt = Date.now() + 3600000;
    const userId = String(user._id || user.id);
    const contentId = String(contentItem._id);
    const tokenPayload = `${userId}:${contentId}:${expiresAt}`;

    const signature = crypto
      .createHmac('sha256', this.getSigningSecret())
      .update(tokenPayload)
      .digest('hex');

    const secureToken = Buffer.from(JSON.stringify({
      u: userId,
      c: contentId,
      e: expiresAt,
      s: signature
    })).toString('base64url');

    const baseUrl = contentItem.fileUrl || `/api/v1/content/stream/${contentId}`;
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}token=${secureToken}`;
  }

  validateSecureToken(tokenStr) {
    try {
      if (typeof tokenStr !== 'string' || !tokenStr) {
        return { valid: false, error: 'Malformed token' };
      }

      const decoded = JSON.parse(Buffer.from(tokenStr, 'base64url').toString('utf8'));
      if (
        !decoded ||
        typeof decoded.u !== 'string' ||
        typeof decoded.c !== 'string' ||
        typeof decoded.e !== 'number' ||
        typeof decoded.s !== 'string'
      ) {
        return { valid: false, error: 'Malformed token' };
      }

      if (Date.now() > decoded.e) {
        return { valid: false, error: 'Token expired' };
      }

      const expectedPayload = `${decoded.u}:${decoded.c}:${decoded.e}`;
      const expectedSignature = crypto
        .createHmac('sha256', this.getSigningSecret())
        .update(expectedPayload)
        .digest('hex');

      const providedBuf = Buffer.from(decoded.s, 'utf8');
      const expectedBuf = Buffer.from(expectedSignature, 'utf8');
      if (providedBuf.length === expectedBuf.length && crypto.timingSafeEqual(providedBuf, expectedBuf)) {
        return { valid: true, userId: decoded.u, contentId: decoded.c };
      }

      return { valid: false, error: 'Invalid signature' };
    } catch {
      return { valid: false, error: 'Malformed token' };
    }
  }
}

module.exports = new StorageService();
