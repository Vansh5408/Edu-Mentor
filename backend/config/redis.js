const { createClient } = require('redis');
const logger = require('../utils/logger');

const REDIS_URL = (process.env.REDIS_URL || '').trim();
const isRedisConfigured = Boolean(REDIS_URL) && process.env.NODE_ENV !== 'test';

let client = null;
let isReady = false;
let connectPromise = null;

if (isRedisConfigured) {
  client = createClient({
    url: REDIS_URL,
    socket: {
      connectTimeout: 3000,
      reconnectStrategy: (retries) => {
        if (retries >= 3) {
          logger.warn('Redis unavailable after 3 retries; continuing without Redis cache.');
          return false;
        }
        return Math.min(retries * 500, 2000);
      },
    },
  });

  client.on('error', (err) => {
    isReady = false;
    logger.warn(`Redis client error: ${err.message}`);
  });

  client.on('ready', () => {
    isReady = true;
    logger.info('Connected to Redis server');
  });

  client.on('end', () => {
    isReady = false;
  });
}

const connectRedis = async () => {
  if (!client) {
    if (process.env.NODE_ENV !== 'test') {
      logger.info('REDIS_URL not configured; skipping Redis connection.');
    }
    return null;
  }

  if (client.isOpen || isReady) return client;
  if (connectPromise) return connectPromise;

  connectPromise = client
    .connect()
    .then(() => client)
    .catch((err) => {
      isReady = false;
      logger.warn(`Redis connection failed (${err.message}); continuing without Redis.`);
      return null;
    })
    .finally(() => {
      connectPromise = null;
    });

  return connectPromise;
};

const disconnectRedis = async () => {
  if (client && client.isOpen) {
    try {
      await client.quit();
    } catch (err) {
      logger.warn(`Error closing Redis client: ${err.message}`);
    } finally {
      isReady = false;
    }
  }
};

const isRedisReady = () => Boolean(client && isReady && client.isOpen);

const redisFacade = {
  get isEnabled() {
    return isRedisConfigured;
  },
  get isReady() {
    return isRedisReady();
  },
  get isOpen() {
    return Boolean(client && client.isOpen);
  },
  isRedisReady,
  connectRedis,
  disconnectRedis,
  connect: connectRedis,
  quit: disconnectRedis,
  disconnect: disconnectRedis,
  get: async (key) => (isRedisReady() ? client.get(key) : null),
  set: async (...args) => (isRedisReady() ? client.set(...args) : null),
  setEx: async (...args) => (isRedisReady() ? client.setEx(...args) : null),
  del: async (...args) => (isRedisReady() ? client.del(...args) : 0),
  ping: async () => (isRedisReady() ? client.ping() : null),
  on: (...args) => (client ? client.on(...args) : redisFacade),
  getClient: () => client,
};

module.exports = redisFacade;
