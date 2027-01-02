const crypto = require('crypto');
const OAuthConnection = require('../models/OAuthConnection');
const DeveloperApplication = require('../models/DeveloperApplication');

const STATE_TTL_MS = 10 * 60 * 1000;
const CODE_TTL_MS = 5 * 60 * 1000;
const MAX_PENDING_ENTRIES = 10000;

const sha256Hex = (value) => crypto.createHash('sha256').update(String(value)).digest('hex');

const verifyClientSecret = (providedSecret, storedSecret) => {
  if (typeof providedSecret !== 'string' || typeof storedSecret !== 'string' || !providedSecret || !storedSecret) {
    return false;
  }
  const providedHash = Buffer.from(sha256Hex(providedSecret), 'hex');
  if (storedSecret.startsWith('sha256$')) {
    const expectedHex = storedSecret.slice('sha256$'.length);
    if (!/^[0-9a-f]{64}$/i.test(expectedHex)) return false;
    return crypto.timingSafeEqual(providedHash, Buffer.from(expectedHex, 'hex'));
  }
  const storedHash = Buffer.from(sha256Hex(storedSecret), 'hex');
  return crypto.timingSafeEqual(providedHash, storedHash);
};

class OAuthManager {
  constructor() {
    this._pendingStates = new Map();
    this._issuedCodes = new Map();
  }

  _prune(map) {
    const now = Date.now();
    for (const [k, v] of map.entries()) {
      if (v.expiresAt <= now) map.delete(k);
    }
    if (map.size > MAX_PENDING_ENTRIES) {
      const oldestKey = map.keys().next().value;
      if (oldestKey !== undefined) map.delete(oldestKey);
    }
  }

  async getAuthorizationUrl(clientId, redirectUri, scopes) {
    if (typeof clientId !== 'string' || !clientId.trim()) {
      throw new Error('Invalid or inactive client ID');
    }
    const app = await DeveloperApplication.findOne({ clientId, status: 'Active' });
    if (!app) throw new Error('Invalid or inactive client ID');

    if (!Array.isArray(app.redirectUris) || !app.redirectUris.includes(redirectUri)) {
      throw new Error('Redirect URI mismatch');
    }

    const state = crypto.randomBytes(32).toString('base64url');
    this._prune(this._pendingStates);
    this._pendingStates.set(sha256Hex(state), {
      clientId,
      redirectUri,
      expiresAt: Date.now() + STATE_TTL_MS
    });

    const scopeStr = Array.isArray(scopes) ? scopes.join(' ') : String(scopes || '');
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: scopeStr,
      state
    });
    return `/oauth/authorize?${params.toString()}`;
  }

  consumeState(state, expectedClientId) {
    if (typeof state !== 'string' || !state) return null;
    this._prune(this._pendingStates);
    const key = sha256Hex(state);
    const entry = this._pendingStates.get(key);
    this._pendingStates.delete(key);
    if (!entry || entry.expiresAt <= Date.now()) return null;
    if (expectedClientId && entry.clientId !== expectedClientId) return null;
    return entry;
  }

  issueAuthorizationCode(clientId, redirectUri, userId, scopes = []) {
    const code = crypto.randomBytes(32).toString('base64url');
    this._prune(this._issuedCodes);
    this._issuedCodes.set(sha256Hex(code), {
      clientId,
      redirectUri,
      userId,
      scopes,
      expiresAt: Date.now() + CODE_TTL_MS
    });
    return code;
  }

  async exchangeCodeForToken(clientId, clientSecret, code, state) {
    if (typeof clientId !== 'string' || typeof clientSecret !== 'string' || typeof code !== 'string' || !code.trim()) {
      throw new Error('clientId, clientSecret, and authorization code are required');
    }

    const app = await DeveloperApplication.findOne({ clientId, status: 'Active' }).select('+clientSecret');
    if (!app || !verifyClientSecret(clientSecret, app.clientSecret)) {
      throw new Error('Invalid client credentials');
    }

    if (state !== undefined) {
      const validState = this.consumeState(state, clientId);
      if (!validState) throw new Error('Invalid or expired OAuth state');
    }

    this._prune(this._issuedCodes);
    const codeKey = sha256Hex(code);
    const codeEntry = this._issuedCodes.get(codeKey);
    this._issuedCodes.delete(codeKey);
    if (!codeEntry || codeEntry.expiresAt <= Date.now() || codeEntry.clientId !== clientId) {
      throw new Error('Invalid or expired authorization code');
    }

    const accessToken = 'edu_at_' + crypto.randomBytes(32).toString('base64url');
    const refreshToken = 'edu_rt_' + crypto.randomBytes(32).toString('base64url');

    return {
      accessToken,
      refreshToken,
      expiresIn: 3600
    };
  }

  async saveConnection(tenantId, userId, clientId, tokenData, scopes) {
    const app = await DeveloperApplication.findOne({ clientId });
    if (!app) throw new Error('Application not found');

    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + (tokenData.expiresIn || 3600));

    const connection = await OAuthConnection.findOneAndUpdate(
      { tenantId, userId, developerApplicationId: app._id },
      {
        accessToken: tokenData.accessToken,
        refreshToken: tokenData.refreshToken,
        expiresAt,
        scopes,
        status: 'Active',
        lastUsedAt: new Date()
      },
      { upsert: true, returnDocument: 'after' }
    );

    return connection;
  }

  async revokeConnection(tenantId, connectionId) {
    const connection = await OAuthConnection.findOneAndUpdate(
      { _id: connectionId, tenantId },
      { status: 'Revoked', accessToken: null, refreshToken: null },
      { returnDocument: 'after' }
    );

    if (!connection) throw new Error('Connection not found');
    return connection;
  }

  async getTenantConnections(tenantId) {
    return await OAuthConnection.find({ tenantId, status: 'Active' })
      .populate('developerApplicationId', 'name description websiteUrl logo');
  }
}

module.exports = new OAuthManager();
