const User = require('../models/User');
const { ethers } = require('ethers');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

class AuthController {
  /**
   * Request nonce for a wallet address
   */
  async getNonce(req, res, next) {
    try {
      const { walletAddress } = req.query;
      if (!walletAddress) {
        return res.status(400).json({ error: 'Wallet address required' });
      }

      const address = walletAddress.toLowerCase();
      let user = await User.findOne({ walletAddress: address });

      const newNonce = Math.floor(Math.random() * 1000000).toString();

      if (!user) {
        user = await User.create({
          walletAddress: address,
          nonce: newNonce
        });
      } else {
        user.nonce = newNonce;
        await user.save();
      }

      res.json({
        success: true,
        nonce: newNonce,
        message: `Sign this message to authenticate with Decentralized Marketplace DApp: ${newNonce}`
      });
    } catch (error) {
      logger.error('Get nonce error:', error);
      next(error);
    }
  }

  /**
   * Authenticate and login with signature
   */
  async login(req, res, next) {
    try {
      const { walletAddress, signature } = req.body;
      if (!walletAddress || !signature) {
        return res.status(400).json({ error: 'Wallet address and signature required' });
      }

      const address = walletAddress.toLowerCase();
      const user = await User.findOne({ walletAddress: address });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const message = `Sign this message to authenticate with Decentralized Marketplace DApp: ${user.nonce}`;
      
      // Recover signer address using ethers
      const recoveredAddress = ethers.verifyMessage(message, signature);

      if (recoveredAddress.toLowerCase() !== address) {
        const ipAddress = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
        const AuditLog = require('../models/AuditLog');
        await AuditLog.create({
          actor: address,
          action: 'FAILED_LOGIN_ATTEMPT',
          target: address,
          ipAddress,
          metadata: { signature, recovered: recoveredAddress }
        });
        return res.status(401).json({ error: 'Invalid signature verification failed' });
      }

      // Generate JWT
      const token = jwt.sign(
        { walletAddress: user.walletAddress, roles: user.roles },
        process.env.JWT_SECRET || 'fallback_secret',
        { expiresIn: process.env.JWT_EXPIRY || '24h' }
      );

      // Rotate nonce
      user.nonce = Math.floor(Math.random() * 1000000).toString();
      await user.save();

      res.json({
        success: true,
        token,
        user: {
          walletAddress: user.walletAddress,
          username: user.username,
          roles: user.roles,
          reputation: user.reputation,
          isVerified: user.isVerified
        }
      });
    } catch (error) {
      logger.error('Login error:', error);
      next(error);
    }
  }

  /**
   * Get current authenticated user details
   */
  async getMe(req, res, next) {
    try {
      res.json({
        success: true,
        user: req.user
      });
    } catch (error) {
      logger.error('Get me error:', error);
      next(error);
    }
  }
}

module.exports = new AuthController();
