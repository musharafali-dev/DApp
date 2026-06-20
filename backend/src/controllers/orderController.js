const Order = require('../models/Order');
const Product = require('../models/Product');
const logger = require('../utils/logger');

class OrderController {
  /**
   * Create order
   */
  async createOrder(req, res, next) {
    try {
      const { productId, quantity, transactionHash, shippingInfo } = req.body;
      if (!productId || !quantity) {
        return res.status(400).json({ error: 'Product ID and quantity required' });
      }

      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      if (product.quantity < quantity) {
        return res.status(400).json({ error: 'Insufficient quantity in stock' });
      }

      const totalPrice = product.price * quantity;

      const order = await Order.create({
        buyer: req.user.walletAddress,
        seller: product.seller,
        product: productId,
        quantity,
        totalPrice,
        currency: product.currency || 'ETH',
        status: 'pending',
        shippingInfo: shippingInfo || {},
        transactionHash
      });

      // Decrement product inventory
      product.quantity -= quantity;
      if (product.quantity === 0) {
        product.status = 'sold';
      }
      await product.save();

      logger.info(`Order created: ${order._id} for product ${productId} by buyer ${req.user.walletAddress}`);

      res.status(201).json({
        success: true,
        order
      });
    } catch (error) {
      logger.error('Create order error:', error);
      next(error);
    }
  }

  /**
   * Get all orders for the authenticated user (buyer or seller)
   */
  async getOrders(req, res, next) {
    try {
      const { role } = req.query;
      const walletAddress = req.user.walletAddress;

      let query = {};
      if (role === 'seller') {
        query.seller = walletAddress;
      } else {
        query.buyer = walletAddress;
      }

      const orders = await Order.find(query)
        .populate('product')
        .sort({ createdAt: -1 })
        .lean();

      res.json({
        success: true,
        orders
      });
    } catch (error) {
      logger.error('Get orders error:', error);
      next(error);
    }
  }

  /**
   * Get single order details
   */
  async getOrder(req, res, next) {
    try {
      const order = await Order.findById(req.params.id)
        .populate('product');

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // Check authorization
      if (order.buyer !== req.user.walletAddress && order.seller !== req.user.walletAddress) {
        return res.status(403).json({ error: 'Not authorized' });
      }

      res.json({
        success: true,
        order
      });
    } catch (error) {
      logger.error('Get order error:', error);
      next(error);
    }
  }

  /**
   * Update order status or shipping info
   */
  async updateOrderStatus(req, res, next) {
    try {
      const { status, shippingInfo } = req.body;
      const order = await Order.findById(req.params.id);

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // Authorization check: only seller can mark shipped or update tracking
      if (status === 'shipped') {
        if (order.seller !== req.user.walletAddress) {
          return res.status(403).json({ error: 'Only seller can mark shipped' });
        }
        order.status = 'shipped';
        if (shippingInfo) {
          order.shippingInfo = { ...order.shippingInfo, ...shippingInfo };
        }
      } 
      // Buyer can confirm delivery
      else if (status === 'delivered') {
        if (order.buyer !== req.user.walletAddress) {
          return res.status(403).json({ error: 'Only buyer can confirm receipt' });
        }
        order.status = 'delivered';
      }
      // General shipping update by seller
      else if (shippingInfo) {
        if (order.seller !== req.user.walletAddress) {
          return res.status(403).json({ error: 'Only seller can update shipping information' });
        }
        order.shippingInfo = { ...order.shippingInfo, ...shippingInfo };
      }

      order.updatedAt = new Date();
      await order.save();

      res.json({
        success: true,
        order
      });
    } catch (error) {
      logger.error('Update order status error:', error);
      next(error);
    }
  }

  /**
   * Dispute order
   */
  async raiseDispute(req, res, next) {
    try {
      const { reason } = req.body;
      const order = await Order.findById(req.params.id);

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      if (order.buyer !== req.user.walletAddress && order.seller !== req.user.walletAddress) {
        return res.status(403).json({ error: 'Not authorized' });
      }

      order.status = 'disputed';
      order.updatedAt = new Date();
      await order.save();

      logger.info(`Dispute raised on order ${order._id} by ${req.user.walletAddress}. Reason: ${reason}`);

      res.json({
        success: true,
        order
      });
    } catch (error) {
      logger.error('Dispute order error:', error);
      next(error);
    }
  }
}

module.exports = new OrderController();
