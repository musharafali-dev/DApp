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

  /**
   * Get transactions for the authenticated user
   */
  async getTransactions(req, res, next) {
    try {
      const Transaction = require('../models/Transaction');
      const address = req.user.walletAddress.toLowerCase();
      const transactions = await Transaction.find({
        $or: [
          { from: address },
          { to: address }
        ]
      }).sort({ timestamp: -1 });

      res.json({
        success: true,
        transactions
      });
    } catch (error) {
      logger.error('Get transactions error:', error);
      next(error);
    }
  }

  /**
   * Apply for seller verification
   */
  async applyVerification(req, res, next) {
    try {
      const VerificationRequest = require('../models/VerificationRequest');
      const { documentUrls } = req.body;
      const walletAddress = req.user.walletAddress.toLowerCase();

      if (!documentUrls || !Array.isArray(documentUrls) || documentUrls.length === 0) {
        return res.status(400).json({ error: 'At least one document IPFS hash/URL is required' });
      }

      // Check if a pending request already exists
      const existing = await VerificationRequest.findOne({ user: walletAddress, status: 'pending' });
      if (existing) {
        return res.status(400).json({ error: 'You already have a pending verification request' });
      }

      const request = await VerificationRequest.create({
        user: walletAddress,
        documentUrls,
        status: 'pending'
      });

      // Log action
      const AuditLog = require('../models/AuditLog');
      await AuditLog.create({
        actor: walletAddress,
        action: 'VERIFICATION_APPLIED',
        target: walletAddress,
        metadata: { requestId: request._id }
      });

      res.status(201).json({
        success: true,
        message: 'Verification application submitted successfully',
        request
      });
    } catch (error) {
      logger.error('Apply verification error:', error);
      next(error);
    }
  }

  /**
   * Get verification application status
   */
  async getVerificationStatus(req, res, next) {
    try {
      const VerificationRequest = require('../models/VerificationRequest');
      const request = await VerificationRequest.findOne({ user: req.user.walletAddress.toLowerCase() }).sort({ createdAt: -1 });
      res.json({
        success: true,
        request
      });
    } catch (error) {
      logger.error('Get verification status error:', error);
      next(error);
    }
  }
}

module.exports = new UserController();
