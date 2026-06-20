const Review = require('../models/Review');
const Order = require('../models/Order');
const User = require('../models/User');
const logger = require('../utils/logger');

class ReviewController {
  /**
   * Submit a review for an order
   */
  async submitReview(req, res, next) {
    try {
      const { orderId, rating, comment, ipfsMetadataHash } = req.body;
      if (!orderId || !rating) {
        return res.status(400).json({ error: 'Order ID and rating required' });
      }

      const order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // Check if order belongs to the buyer
      if (order.buyer !== req.user.walletAddress) {
        return res.status(403).json({ error: 'Only buyer can review the order' });
      }

      // Check if order status is delivered (completed)
      if (order.status !== 'delivered' && order.status !== 'resolved') {
        return res.status(400).json({ error: 'Order must be completed before leaving a review' });
      }

      // Check if review already exists for this order
      const existingReview = await Review.findOne({ order: orderId });
      if (existingReview) {
        return res.status(400).json({ error: 'Review already submitted for this order' });
      }

      const review = await Review.create({
        reviewer: req.user.walletAddress,
        seller: order.seller,
        product: order.product,
        order: orderId,
        rating,
        comment: comment || '',
        ipfsMetadataHash
      });

      // Update seller's reputation in User model
      const seller = await User.findOne({ walletAddress: order.seller });
      if (seller) {
        const totalReviews = seller.reputation.totalReviews + 1;
        const totalRatingSum = (seller.reputation.averageRating * seller.reputation.totalReviews) + rating;
        const averageRating = totalRatingSum / totalReviews;
        
        let positiveReviews = seller.reputation.positiveReviews;
        if (rating >= 4) {
          positiveReviews += 1;
        }

        seller.reputation = {
          score: Math.round((positiveReviews / totalReviews) * 100),
          totalReviews,
          averageRating,
          positiveReviews
        };

        await seller.save();
      }

      logger.info(`Review submitted: ${review._id} for order ${orderId} by reviewer ${req.user.walletAddress}`);

      res.status(201).json({
        success: true,
        review
      });
    } catch (error) {
      logger.error('Submit review error:', error);
      next(error);
    }
  }

  /**
   * Get reviews for a product
   */
  async getProductReviews(req, res, next) {
    try {
      const reviews = await Review.find({ product: req.params.id, isFlagged: false })
        .sort({ createdAt: -1 })
        .lean();

      res.json({
        success: true,
        reviews
      });
    } catch (error) {
      logger.error('Get product reviews error:', error);
      next(error);
    }
  }

  /**
   * Get reviews for a seller
   */
  async getSellerReviews(req, res, next) {
    try {
      const address = req.params.address.toLowerCase();
      const reviews = await Review.find({ seller: address, isFlagged: false })
        .sort({ createdAt: -1 })
        .lean();

      res.json({
        success: true,
        reviews
      });
    } catch (error) {
      logger.error('Get seller reviews error:', error);
      next(error);
    }
  }

  /**
   * Flag inappropriate review
   */
  async flagReview(req, res, next) {
    try {
      const { reason } = req.body;
      const review = await Review.findById(req.params.id);

      if (!review) {
        return res.status(404).json({ error: 'Review not found' });
      }

      review.isFlagged = true;
      review.flags.push({
        reportedBy: req.user.walletAddress,
        reason: reason || 'Inappropriate content'
      });

      await review.save();

      res.json({
        success: true,
        message: 'Review flagged successfully'
      });
    } catch (error) {
      logger.error('Flag review error:', error);
      next(error);
    }
  }
}

module.exports = new ReviewController();
