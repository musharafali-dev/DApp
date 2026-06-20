const User = require('../models/User');
const logger = require('../utils/logger');

class UserController {
  /**
   * Get user profile by wallet address
   */
  async getProfile(req, res, next) {
    try {
      const address = req.params.address.toLowerCase();
      const user = await User.findOne({ walletAddress: address });
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({
        success: true,
        user
      });
    } catch (error) {
      logger.error('Get profile error:', error);
      next(error);
    }
  }

  /**
   * Update current user profile
   */
  async updateProfile(req, res, next) {
    try {
      const { username, email, bio, profileImage } = req.body;
      const user = req.user; // from auth middleware

      if (username) {
        // Check if username is already taken by another user
        const existingUser = await User.findOne({ username, walletAddress: { $ne: user.walletAddress } });
        if (existingUser) {
          return res.status(400).json({ error: 'Username already taken' });
        }
        user.username = username;
      }

      if (email) {
        // Check if email is already taken
        const existingEmail = await User.findOne({ email, walletAddress: { $ne: user.walletAddress } });
        if (existingEmail) {
          return res.status(400).json({ error: 'Email already registered' });
        }
        user.email = email;
      }

      if (bio !== undefined) user.bio = bio;
      if (profileImage !== undefined) user.profileImage = profileImage;

      // Automatically assign seller role if they completed profile info
      if (user.username && user.email && !user.roles.includes('seller')) {
        user.roles.push('seller');
      }

      await user.save();

      res.json({
        success: true,
        user
      });
    } catch (error) {
      logger.error('Update profile error:', error);
      next(error);
    }
  }
}

module.exports = new UserController();
