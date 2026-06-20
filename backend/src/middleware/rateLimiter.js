const rateLimit = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const { redisClient } = require('../config/redis');

const apiLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args) => redisClient.call(...args),
    prefix: 'rate-limit:'
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: { error: 'Too many requests, please try again later' }
});

const createProductLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args) => redisClient.call(...args),
    prefix: 'rate-limit-create:'
  }),
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit to 10 products per hour
  message: { error: 'Product creation limit reached, please try again later' }
});

module.exports = { apiLimiter, createProductLimiter };
