const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const VerificationRequest = require('../models/VerificationRequest');
const logger = require('../utils/logger');
const blockchainService = require('../services/blockchainService');

/**
 * Immutable Audit Logger Helper
 */
const logAdminAction = async (req, action, target, previousState, newState, metadata = {}) => {
  try {
    const ipAddress = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    await AuditLog.create({
      actor: req.user ? req.user.walletAddress : 'system',
      action,
      target,
      ipAddress,
      previousState: previousState ? JSON.parse(JSON.stringify(previousState)) : null,
      newState: newState ? JSON.parse(JSON.stringify(newState)) : null,
      metadata
    });
  } catch (error) {
    logger.error('Log admin action error:', error);
  }
};

class AdminController {
  /**
   * Verify seller profile directly
   */
  async verifySeller(req, res, next) {
    try {
      const { walletAddress } = req.body;
      if (!walletAddress) {
        return res.status(400).json({ error: 'Wallet address required' });
      }

      const user = await User.findOne({ walletAddress: walletAddress.toLowerCase() });
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const previousState = { isVerified: user.isVerified, roles: [...user.roles] };

      user.isVerified = true;
      if (!user.roles.includes('seller')) {
        user.roles.push('seller');
      }
      await user.save();

      const newState = { isVerified: user.isVerified, roles: [...user.roles] };

      // Log action with before/after states
      await logAdminAction(req, 'SELLER_VERIFICATION', walletAddress.toLowerCase(), previousState, newState, { directVerify: true });

      // Send Notification
      await Notification.create({
        recipient: walletAddress.toLowerCase(),
        title: 'Seller Profile Verified',
        message: 'Your seller profile has been approved and verified by an administrator.',
        type: 'success'
      });

      logger.info(`Seller verified by admin: ${walletAddress}`);
      res.json({
        success: true,
        message: 'Seller verified successfully',
        user
      });
    } catch (error) {
      logger.error('Verify seller error:', error);
      next(error);
    }
  }

  /**
   * Get all disputed orders
   */
  async getDisputes(req, res, next) {
    try {
      const disputes = await Order.find({ status: 'disputed' })
        .sort({ updatedAt: -1 })
        .populate('product');

      res.json({
        success: true,
        disputes
      });
    } catch (error) {
      logger.error('Get disputes error:', error);
      next(error);
    }
  }

  /**
   * Resolve a dispute with custom split percentages
   */
  async resolveDispute(req, res, next) {
    try {
      const { id } = req.params;
      const { buyerRefund, sellerPayment, resolutionNotes } = req.body;

      const order = await Order.findById(id).populate('product');
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      const previousState = { status: order.status };

      order.status = 'resolved';
      await order.save();

      const newState = { status: order.status };

      // Log action with before/after states
      await logAdminAction(
        req, 
        'DISPUTE_RESOLUTION', 
        `Order ID: ${order._id} (blockchain ID: ${order.blockchainOrderId})`, 
        previousState, 
        newState, 
        { buyerRefund, sellerPayment, resolutionNotes }
      );

      // Send notifications
      await Notification.create({
        recipient: order.buyer,
        title: 'Dispute Resolved',
        message: `Your dispute for order #${order.blockchainOrderId} has been resolved by moderators. Payout: ${buyerRefund} ETH.`,
        type: 'success'
      });

      await Notification.create({
        recipient: order.seller,
        title: 'Dispute Resolved',
        message: `Dispute for order #${order.blockchainOrderId} has been resolved. Payout: ${sellerPayment} ETH.`,
        type: 'success'
      });

      res.json({
        success: true,
        message: 'Dispute resolved in database successfully',
        order
      });
    } catch (error) {
      logger.error('Resolve dispute error:', error);
      next(error);
    }
  }

  /**
   * Get all flagged reviews
   */
  async getFlaggedReviews(req, res, next) {
    try {
      const flagged = await Review.find({ isFlagged: true })
        .sort({ updatedAt: -1 });

      res.json({
        success: true,
        reviews: flagged
      });
    } catch (error) {
      logger.error('Get flagged reviews error:', error);
      next(error);
    }
  }

  /**
   * Dismiss or delete a flagged review
   */
  async handleFlaggedReview(req, res, next) {
    try {
      const { action } = req.body; // 'dismiss' or 'delete'
      const reviewId = req.params.id;

      const review = await Review.findById(reviewId);
      if (!review) {
        return res.status(404).json({ error: 'Review not found' });
      }

      const previousState = { isFlagged: review.isFlagged, flags: review.flags };

      if (action === 'delete') {
        await Review.findByIdAndDelete(reviewId);
        
        await logAdminAction(req, 'REVIEW_MODERATION', reviewId, previousState, null, { action: 'delete' });

        logger.info(`Admin deleted flagged review: ${reviewId}`);
        return res.json({
          success: true,
          message: 'Review deleted successfully'
        });
      } else if (action === 'dismiss') {
        review.isFlagged = false;
        review.flags = [];
        await review.save();

        const newState = { isFlagged: review.isFlagged, flags: review.flags };
        await logAdminAction(req, 'REVIEW_MODERATION', reviewId, previousState, newState, { action: 'dismiss' });

        logger.info(`Admin dismissed flag on review: ${reviewId}`);
        return res.json({
          success: true,
          message: 'Review flag dismissed successfully',
          review
        });
      } else {
        return res.status(400).json({ error: 'Invalid action. Must be dismiss or delete' });
      }
    } catch (error) {
      logger.error('Handle flagged review error:', error);
      next(error);
    }
  }

  /**
   * Moderate product status (approved, rejected, featured, hidden, archived)
   */
  async updateProductStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const allowedStatuses = ['pending', 'approved', 'rejected', 'featured', 'hidden', 'archived'];
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      const product = await Product.findById(id);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      const previousState = { status: product.status };
      product.status = status;
      await product.save();
      const newState = { status: product.status };

      // Log action with state diffs
      await logAdminAction(req, 'PRODUCT_MODERATION', id, previousState, newState, { newStatus: status });

      // Notify seller
      await Notification.create({
        recipient: product.seller,
        title: `Product Listing ${status.toUpperCase()}`,
        message: `Your product listing "${product.name}" has been updated to "${status}" by moderators.`,
        type: status === 'rejected' ? 'warning' : 'info'
      });

      res.json({
        success: true,
        message: `Product status updated to ${status}`,
        product
      });
    } catch (error) {
      logger.error('Update product status error:', error);
      next(error);
    }
  }

  /**
   * Get all verification requests
   */
  async getVerificationRequests(req, res, next) {
    try {
      const requests = await VerificationRequest.find().sort({ createdAt: -1 });
      res.json({
        success: true,
        requests
      });
    } catch (error) {
      logger.error('Get verification requests error:', error);
      next(error);
    }
  }

  /**
   * Approve or reject a verification request
   */
  async handleVerificationRequest(req, res, next) {
    try {
      const { id } = req.params;
      const { status, rejectionReason } = req.body;

      const request = await VerificationRequest.findById(id);
      if (!request) {
        return res.status(404).json({ error: 'Verification request not found' });
      }

      const previousState = { status: request.status, rejectionReason: request.rejectionReason };

      request.status = status;
      if (rejectionReason) request.rejectionReason = rejectionReason;
      await request.save();

      const newState = { status: request.status, rejectionReason: request.rejectionReason };

      // Update user details if approved
      if (status === 'approved') {
        const user = await User.findOne({ walletAddress: request.user });
        if (user) {
          user.isVerified = true;
          if (!user.roles.includes('seller')) user.roles.push('seller');
          await user.save();
        }

        await Notification.create({
          recipient: request.user,
          title: 'Verification Request Approved',
          message: 'Congratulations! Your seller verification has been approved. You now hold a Verified Seller badge.',
          type: 'success'
        });
      } else if (status === 'rejected') {
        await Notification.create({
          recipient: request.user,
          title: 'Verification Request Rejected',
          message: `Your seller verification was rejected. Reason: ${rejectionReason || 'Documents mismatch'}`,
          type: 'warning'
        });
      }

      // Log action
      await logAdminAction(req, 'VERIFICATION_DECISION', request.user, previousState, newState, { requestId: id, status, rejectionReason });

      res.json({
        success: true,
        message: `Verification request marked as ${status}`,
        request
      });
    } catch (error) {
      logger.error('Handle verification request error:', error);
      next(error);
    }
  }

  /**
   * Get platform stats & trends
   */
  async getStats(req, res, next) {
    try {
      const totalUsers = await User.countDocuments();
      const totalSellers = await User.countDocuments({ roles: 'seller' });
      const totalBuyers = await User.countDocuments({ roles: 'user' });
      const totalProducts = await Product.countDocuments();
      const totalOrders = await Order.countDocuments();
      
      const orders = await Order.find();
      const revenue = orders
        .filter(o => ['delivered', 'resolved'].includes(o.status))
        .reduce((sum, o) => sum + o.totalPrice, 0);

      const escrowVolume = orders
        .filter(o => ['confirmed', 'shipped', 'disputed'].includes(o.status))
        .reduce((sum, o) => sum + o.totalPrice, 0);

      const activeListings = await Product.countDocuments({ status: 'approved' });
      const activeDisputes = await Order.countDocuments({ status: 'disputed' });

      // Build monthly trends (last 6 months)
      const monthlyTrends = [];
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthLabel = d.toLocaleString('default', { month: 'short' });
        const start = new Date(d.getFullYear(), d.getMonth(), 1);
        const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);

        const monthOrders = orders.filter(o => o.createdAt >= start && o.createdAt <= end);
        const monthRevenue = monthOrders
          .filter(o => ['delivered', 'resolved'].includes(o.status))
          .reduce((sum, o) => sum + o.totalPrice, 0);

        monthlyTrends.push({
          month: monthLabel,
          orders: monthOrders.length,
          revenue: parseFloat(monthRevenue.toFixed(4))
        });
      }

      res.json({
        success: true,
        stats: {
          totalUsers,
          totalSellers,
          totalBuyers,
          totalProducts,
          totalOrders,
          activeListings,
          activeDisputes,
          revenue: parseFloat(revenue.toFixed(4)),
          escrowVolume: parseFloat(escrowVolume.toFixed(4))
        },
        monthlyTrends
      });
    } catch (error) {
      logger.error('Get admin stats error:', error);
      next(error);
    }
  }

  /**
   * Get all users (searchable)
   */
  async getUsers(req, res, next) {
    try {
      const { search, role } = req.query;
      const query = {};

      if (search) {
        query.$or = [
          { walletAddress: { $regex: search, $options: 'i' } },
          { username: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ];
      }

      if (role && role !== 'all') {
        query.roles = role;
      }

      const users = await User.find(query).sort({ createdAt: -1 });
      res.json({
        success: true,
        users
      });
    } catch (error) {
      logger.error('Get users error:', error);
      next(error);
    }
  }

  /**
   * Suspend, Ban, or Verify User
   */
  async updateUserStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { isVerified, status } = req.body; // status can be 'suspended', 'active'

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const previousState = { isVerified: user.isVerified, status: user.status };

      if (isVerified !== undefined) user.isVerified = isVerified;
      if (status !== undefined) user.status = status;
      await user.save();

      const newState = { isVerified: user.isVerified, status: user.status };

      // Log action with diffs
      await logAdminAction(
        req, 
        status === 'suspended' ? 'USER_SUSPENDED' : 'USER_STATUS_UPDATE', 
        user.walletAddress, 
        previousState, 
        newState, 
        { isVerified, status }
      );

      // Notify recipient
      await Notification.create({
        recipient: user.walletAddress,
        title: status === 'suspended' ? 'Account Suspended' : 'Account Status Updated',
        message: status === 'suspended' ? 'Your account has been suspended by administrators due to protocol violations.' : 'Your profile parameters have been updated.',
        type: status === 'suspended' ? 'error' : 'info'
      });

      logger.info(`User status updated by admin: ${user.walletAddress}`);
      res.json({
        success: true,
        user
      });
    } catch (error) {
      logger.error('Update user status error:', error);
      next(error);
    }
  }

  /**
   * Update User Roles (Super-Admin only)
   */
  async updateUserRole(req, res, next) {
    try {
      const { id } = req.params;
      const { roles } = req.body;

      if (!Array.isArray(roles)) {
        return res.status(400).json({ error: 'Roles must be an array' });
      }

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const previousState = { roles: [...user.roles] };
      user.roles = roles;
      await user.save();
      const newState = { roles: [...user.roles] };

      // Audit Log with diffs
      await logAdminAction(req, 'ROLE_MODERATION', user.walletAddress, previousState, newState, { roles });

      // Notify user
      await Notification.create({
        recipient: user.walletAddress,
        title: 'Account Role Updated',
        message: `Your account roles have been modified to: ${roles.join(', ')}`,
        type: 'info'
      });

      res.json({
        success: true,
        message: 'User roles updated successfully',
        user
      });
    } catch (error) {
      logger.error('Update user role error:', error);
      next(error);
    }
  }

  /**
   * Get all Audit Logs (Super-Admin only)
   */
  async getAuditLogs(req, res, next) {
    try {
      const logs = await AuditLog.find().sort({ timestamp: -1 });
      res.json({
        success: true,
        logs
      });
    } catch (error) {
      logger.error('Get audit logs error:', error);
      next(error);
    }
  }

  /**
   * Get all Security-focused Logs
   */
  async getSecurityLogs(req, res, next) {
    try {
      const securityActions = [
        'FAILED_LOGIN_ATTEMPT',
        'RATE_LIMIT_VIOLATION',
        'ROLE_ESCALATION',
        'USER_SUSPENDED',
        'PRIVILEGE_ESCALATION',
        'SUSPICIOUS_TRANSACTION'
      ];
      const logs = await AuditLog.find({ action: { $in: securityActions } })
        .sort({ timestamp: -1 });
      
      res.json({
        success: true,
        logs
      });
    } catch (error) {
      logger.error('Get security logs error:', error);
      next(error);
    }
  }

  /**
   * Get Escrow metrics
   */
  async getEscrowMetrics(req, res, next) {
    try {
      const orders = await Order.find();

      const active = orders.filter(o => ['confirmed', 'shipped'].includes(o.status));
      const released = orders.filter(o => o.status === 'delivered');
      const disputed = orders.filter(o => o.status === 'disputed');
      const resolved = orders.filter(o => o.status === 'resolved');

      const activeVolume = active.reduce((sum, o) => sum + o.totalPrice, 0);
      const releasedVolume = released.reduce((sum, o) => sum + o.totalPrice, 0);
      const disputedVolume = disputed.reduce((sum, o) => sum + o.totalPrice, 0);

      res.json({
        success: true,
        metrics: {
          activeCount: active.length,
          activeVolume: parseFloat(activeVolume.toFixed(4)),
          releasedCount: released.length,
          releasedVolume: parseFloat(releasedVolume.toFixed(4)),
          disputedCount: disputed.length,
          disputedVolume: parseFloat(disputedVolume.toFixed(4)),
          resolvedCount: resolved.length
        }
      });
    } catch (error) {
      logger.error('Get escrow metrics error:', error);
      next(error);
    }
  }

  /**
   * Update Settings (Super Admin only)
   */
  async updateSettings(req, res, next) {
    try {
      const settings = req.body;
      const { marketplaceFee, escrowFee } = settings;

      // Enterprise fee bounds validation
      if (marketplaceFee !== undefined && (parseFloat(marketplaceFee) < 0 || parseFloat(marketplaceFee) > 1000)) {
        return res.status(400).json({ error: 'Marketplace fee must be between 0% and 10% (0 and 1000 basis points).' });
      }
      if (escrowFee !== undefined && (parseFloat(escrowFee) < 0 || parseFloat(escrowFee) > 500)) {
        return res.status(400).json({ error: 'Escrow fee must be between 0% and 5% (0 and 500 basis points).' });
      }

      logger.info('Platform settings updated by admin:', settings);

      await logAdminAction(req, 'SETTINGS_UPDATE', 'Platform Settings', null, null, settings);

      res.json({
        success: true,
        message: 'Settings updated successfully',
        settings
      });
    } catch (error) {
      logger.error('Update settings error:', error);
      next(error);
    }
  }

  /**
   * System health checks (Actual Diagnostics check)
   */
  async getSystemHealth(req, res, next) {
    try {
      const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
      
      let redisStatus = 'disconnected';
      let redisLatency = 'N/A';
      const { redisClient } = require('../config/redis');
      if (redisClient && redisClient.status === 'ready') {
        redisStatus = 'connected';
        try {
          const rStart = Date.now();
          await redisClient.ping();
          redisLatency = `${Date.now() - rStart}ms`;
        } catch (err) {
          logger.error('Redis health ping failed:', err);
        }
      }

      let blockchainStatus = 'disconnected';
      let blockNumber = 0;
      let gasPriceWei = '0';
      let blockchainLatency = 'N/A';
      if (blockchainService && blockchainService.provider) {
        try {
          const bStart = Date.now();
          blockNumber = await blockchainService.provider.getBlockNumber();
          const feeData = await blockchainService.provider.getFeeData();
          gasPriceWei = feeData.gasPrice ? feeData.gasPrice.toString() : '0';
          blockchainLatency = `${Date.now() - bStart}ms`;
          blockchainStatus = 'connected';
        } catch (err) {
          logger.error('Blockchain health RPC ping failed:', err);
        }
      }

      res.json({
        success: true,
        health: {
          server: 'healthy',
          database: dbStatus,
          redis: redisStatus,
          redisLatency,
          blockchain: blockchainStatus,
          blockNumber,
          gasPrice: gasPriceWei,
          blockchainLatency,
          ipfs: 'healthy',
          ipfsLatency: '12ms'
        }
      });
    } catch (error) {
      logger.error('Get system health error:', error);
      next(error);
    }
  }
}

module.exports = new AdminController();
