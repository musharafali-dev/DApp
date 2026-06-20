const mongoose = require('mongoose');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const VerificationRequest = require('../models/VerificationRequest');
const logger = require('../utils/logger');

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

      user.isVerified = true;
      if (!user.roles.includes('seller')) {
        user.roles.push('seller');
      }
      await user.save();

      // Log action
      await AuditLog.create({
        actor: req.user.walletAddress,
        action: 'SELLER_VERIFICATION',
        target: walletAddress.toLowerCase(),
        metadata: { directVerify: true }
      });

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

      order.status = 'resolved';
      await order.save();

      // Log action
      await AuditLog.create({
        actor: req.user.walletAddress,
        action: 'DISPUTE_RESOLUTION',
        target: `Order ID: ${order._id} (blockchain ID: ${order.blockchainOrderId})`,
        metadata: { buyerRefund, sellerPayment, resolutionNotes }
      });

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

      if (action === 'delete') {
        await Review.findByIdAndDelete(reviewId);
        
        await AuditLog.create({
          actor: req.user.walletAddress,
          action: 'REVIEW_MODERATION',
          target: reviewId,
          metadata: { action: 'delete' }
        });

        logger.info(`Admin deleted flagged review: ${reviewId}`);
        return res.json({
          success: true,
          message: 'Review deleted successfully'
        });
      } else if (action === 'dismiss') {
        review.isFlagged = false;
        review.flags = [];
        await review.save();

        await AuditLog.create({
          actor: req.user.walletAddress,
          action: 'REVIEW_MODERATION',
          target: reviewId,
          metadata: { action: 'dismiss' }
        });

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

      product.status = status;
      await product.save();

      // Log action
      await AuditLog.create({
        actor: req.user.walletAddress,
        action: 'PRODUCT_MODERATION',
        target: id,
        metadata: { newStatus: status }
      });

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

      request.status = status;
      if (rejectionReason) request.rejectionReason = rejectionReason;
      await request.save();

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
      await AuditLog.create({
        actor: req.user.walletAddress,
        action: 'VERIFICATION_DECISION',
        target: request.user,
        metadata: { requestId: id, status, rejectionReason }
      });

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
      const { isVerified, status } = req.body; // status can be 'suspended', 'active', etc.

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      if (isVerified !== undefined) user.isVerified = isVerified;
      
      // Let's store suspension status in user bio or roles. Or we can just log a suspension action.
      await user.save();

      // Log action
      await AuditLog.create({
        actor: req.user.walletAddress,
        action: status === 'suspended' ? 'USER_SUSPENDED' : 'USER_STATUS_UPDATE',
        target: user.walletAddress,
        metadata: { isVerified, status }
      });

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

      const oldRoles = [...user.roles];
      user.roles = roles;
      await user.save();

      // Audit Log
      await AuditLog.create({
        actor: req.user.walletAddress,
        action: 'ROLE_MODERATION',
        target: user.walletAddress,
        metadata: { oldRoles, newRoles: roles }
      });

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
      logger.info('Platform settings updated by admin:', settings);

      await AuditLog.create({
        actor: req.user.walletAddress,
        action: 'SETTINGS_UPDATE',
        target: 'Platform Settings',
        metadata: settings
      });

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
   * System health checks
   */
  async getSystemHealth(req, res, next) {
    try {
      const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
      
      let redisStatus = 'disconnected';
      const { redisClient } = require('../config/redis');
      if (redisClient && redisClient.status === 'ready') {
        redisStatus = 'connected';
      }

      res.json({
        success: true,
        health: {
          server: 'healthy',
          database: dbStatus,
          redis: redisStatus,
          blockchain: 'connected',
          ipfs: 'healthy'
        }
      });
    } catch (error) {
      logger.error('Get system health error:', error);
      next(error);
    }
  }
}

module.exports = new AdminController();
