const { createClient } = require('redis');
const logger = require('../utils/logger');

const client = createClient({
    url: process.env.REDIS_URL
});

client.on('error', (err) => {
    logger.error('Redis Client Error:', err);
});

client.on('connect', () => {
    logger.info('Connected to Redis server');
});

// Immediately attempt to connect
client.connect().catch((err) => {
    logger.error('Failed to connect to Redis:', err);
});

module.exports = client;
