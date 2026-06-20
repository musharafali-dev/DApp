const { redisClient } = require('../config/redis');
const logger = require('../utils/logger');

class CacheService {
  /**
   * Get cached data by key
   */
  async get(key) {
    try {
      if (redisClient.status !== 'ready') return null;
      const data = await redisClient.get(key);
      if (!data) return null;
      return JSON.parse(data);
    } catch (error) {
      logger.error(`Redis GET error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set cache data with TTL (in seconds)
   */
  async set(key, value, ttlSeconds = 300) {
    try {
      if (redisClient.status !== 'ready') return false;
      const stringifiedValue = JSON.stringify(value);
      await redisClient.set(key, stringifiedValue, 'EX', ttlSeconds);
      return true;
    } catch (error) {
      logger.error(`Redis SET error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Delete cache data by key
   */
  async del(key) {
    try {
      if (redisClient.status !== 'ready') return false;
      await redisClient.del(key);
      return true;
    } catch (error) {
      logger.error(`Redis DEL error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Invalidate multiple keys by pattern
   */
  async invalidatePattern(pattern) {
    try {
      if (redisClient.status !== 'ready') return false;
      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(...keys);
      }
      return true;
    } catch (error) {
      logger.error(`Redis invalidatePattern error for pattern ${pattern}:`, error);
      return false;
    }
  }
}

module.exports = new CacheService();
