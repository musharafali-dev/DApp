const { ethers } = require('ethers');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');
const logger = require('../utils/logger');
const cacheService = require('./cacheService');
const emailService = require('./emailService');

class BlockchainService {
  constructor() {
    this.provider = null;
    this.marketplace = null;
    this.escrow = null;
    this.reviewSystem = null;
    this.isListening = false;
  }

  /**
   * Initialize contract instances
   */
  async initialize() {
    try {
      this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL || 'http://localhost:8545');

      const marketplaceABI = require('../../../blockchain/artifacts/contracts/Marketplace.sol/Marketplace.json').abi;
      const escrowABI = require('../../../blockchain/artifacts/contracts/Escrow.sol/Escrow.json').abi;
      const reviewSystemABI = require('../../../blockchain/artifacts/contracts/ReviewSystem.sol/ReviewSystem.json').abi;

      this.marketplace = new ethers.Contract(
        process.env.MARKETPLACE_ADDRESS || ethers.ZeroAddress,
        marketplaceABI,
        this.provider
      );

      this.escrow = new ethers.Contract(
        process.env.ESCROW_ADDRESS || ethers.ZeroAddress,
        escrowABI,
        this.provider
      );

      this.reviewSystem = new ethers.Contract(
        process.env.REVIEW_SYSTEM_ADDRESS || ethers.ZeroAddress,
        reviewSystemABI,
        this.provider
      );

      logger.info('Blockchain contracts initialized for event listening');
    } catch (error) {
      logger.error('Blockchain service initialization error:', error);
      throw error;
    }
  }

  /**
   * Start event listeners
   */
  async startListening() {
    if (this.isListening) {
      logger.warn('Blockchain event listeners are already active.');
      return;
    }

    try {
      await this.initialize();

      // Marketplace events
      this.marketplace.on('ProductListed', this.handleProductListed.bind(this));
      this.marketplace.on('ProductUpdated', this.handleProductUpdated.bind(this));
      this.marketplace.on('ProductDelisted', this.handleProductDelisted.bind(this));
      this.marketplace.on('ProductPurchased', this.handleProductPurchased.bind(this));
      this.marketplace.on('OrderStatusUpdated', this.handleOrderStatusUpdated.bind(this));
      this.marketplace.on('SellerVerified', this.handleSellerVerified.bind(this));

      // Escrow events
      this.escrow.on('EscrowCreated', this.handleEscrowCreated.bind(this));
      this.escrow.on('FundsReleased', this.handleFundsReleased.bind(this));
      this.escrow.on('DisputeRaised', this.handleDisputeRaised.bind(this));
      this.escrow.on('DisputeResolved', this.handleDisputeResolved.bind(this));

      // Review events
      this.reviewSystem.on('ReviewSubmitted', this.handleReviewSubmitted.bind(this));
      this.reviewSystem.on('ReputationUpdated', this.handleReputationUpdated.bind(this));

      this.isListening = true;
      logger.info('Blockchain event listeners started successfully');
    } catch (error) {
      logger.error('Failed to start blockchain event listeners:', error);
    }
  }

  /**
   * Stop event listeners
   */
  stopListening() {
    if (this.marketplace) this.marketplace.removeAllListeners();
    if (this.escrow) this.escrow.removeAllListeners();
    if (this.reviewSystem) this.reviewSystem.removeAllListeners();

    this.isListening = false;
    logger.info('Blockchain event listeners stopped');
  }

  // ============ Event Handlers ============

  async handleProductListed(productId, seller, name, price, timestamp, event) {
    try {
      logger.info(`ProductListed event: productId=${productId}, seller=${seller}`);
      const txHash = event.log.transactionHash;

      // Find by temp matching properties or create new
      let product = await Product.findOne({
        seller: seller.toLowerCase(),
        name,
        blockchainProductId: { $exists: false }
      });

      if (product) {
        product.blockchainProductId = Number(productId);
        product.status = 'pending'; // Enforces "Pending Review" lifecycle state
        await product.save();
      } else {
        product = await Product.create({
          seller: seller.toLowerCase(),
          name,
          description: 'Listed via blockchain transaction',
          price: parseFloat(ethers.formatEther(price)),
          category: 'Other',
          quantity: 1,
          status: 'pending', // Pending Admin approval
          blockchainProductId: Number(productId)
        });
      }

      // Record transaction
      await Transaction.findOneAndUpdate(
        { hash: txHash.toLowerCase() },
        {
          hash: txHash.toLowerCase(),
          from: seller.toLowerCase(),
          to: this.marketplace.target.toLowerCase(),
          value: price.toString(),
          methodName: 'listProduct',
          blockNumber: event.log.blockNumber,
          status: 'success'
        },
        { upsert: true }
      );

      // Audit Log
      await AuditLog.create({
        actor: seller.toLowerCase(),
        action: 'PRODUCT_LISTED',
        target: product._id.toString(),
        metadata: { blockchainProductId: Number(productId), txHash }
      });

      // Notification
      await Notification.create({
        recipient: seller.toLowerCase(),
        title: 'Listing Indexed - Pending Approval',
        message: `Your product "${name}" has been indexed and is pending admin moderation.`,
        type: 'info'
      });

      // Notify Admins
      await Notification.create({
        recipient: 'all', // Admin dashboard listens to announcements or gets all
        title: 'New Product Pending Review',
        message: `A new listing "${name}" is waiting for moderation approval.`,
        type: 'info'
      });

      // Invalidate cache
      await cacheService.invalidatePattern('products:*');
      await cacheService.invalidatePattern(`seller:${seller}:*`);
    } catch (error) {
      logger.error('Handle ProductListed error:', error);
    }
  }

  async handleProductUpdated(productId, seller, event) {
    try {
      logger.info(`ProductUpdated event: productId=${productId}`);
      // Invalidate cache
      await cacheService.invalidatePattern(`product:${productId}:*`);
      await cacheService.invalidatePattern(`seller:${seller}:*`);
    } catch (error) {
      logger.error('Handle ProductUpdated error:', error);
    }
  }

  async handleProductDelisted(productId, event) {
    try {
      logger.info(`ProductDelisted event: productId=${productId}`);
      const product = await Product.findOneAndUpdate(
        { blockchainProductId: Number(productId) },
        { status: 'archived' } // Sets status to archived
      );

      if (product) {
        await AuditLog.create({
          actor: product.seller.toLowerCase(),
          action: 'PRODUCT_DELISTED',
          target: product._id.toString(),
          metadata: { blockchainProductId: Number(productId) }
        });

        await Notification.create({
          recipient: product.seller.toLowerCase(),
          title: 'Product Delisted',
          message: `Your listing "${product.name}" has been successfully delisted (archived).`,
          type: 'warning'
        });
      }

      await cacheService.invalidatePattern(`product:${productId}:*`);
      await cacheService.invalidatePattern('products:*');
    } catch (error) {
      logger.error('Handle ProductDelisted error:', error);
    }
  }

  async handleProductPurchased(productId, orderId, buyer, quantity, totalPrice, event) {
    try {
      logger.info(`ProductPurchased event: orderId=${orderId}, buyer=${buyer}`);
      const txHash = event.log.transactionHash;

      const product = await Product.findOne({ blockchainProductId: Number(productId) });

      if (product) {
        product.quantity = Math.max(0, product.quantity - Number(quantity));
        if (product.quantity === 0) {
          product.status = 'sold'; // Marks sold out products as sold
        }
        await product.save();
      }

      let order = await Order.findOne({
        buyer: buyer.toLowerCase(),
        product: product ? product._id : null,
        blockchainOrderId: { $exists: false }
      });

      if (order) {
        order.blockchainOrderId = Number(orderId);
        order.status = 'confirmed';
        order.transactionHash = txHash.toLowerCase();
        await order.save();
      } else {
        order = await Order.create({
          buyer: buyer.toLowerCase(),
          seller: product ? product.seller.toLowerCase() : ethers.ZeroAddress,
          product: product ? product._id : null,
          quantity: Number(quantity),
          totalPrice: parseFloat(ethers.formatEther(totalPrice)),
          blockchainOrderId: Number(orderId),
          status: 'confirmed',
          transactionHash: txHash.toLowerCase()
        });
      }

      // Record transaction
      await Transaction.findOneAndUpdate(
        { hash: txHash.toLowerCase() },
        {
          hash: txHash.toLowerCase(),
          from: buyer.toLowerCase(),
          to: this.marketplace.target.toLowerCase(),
          value: totalPrice.toString(),
          methodName: 'purchaseProduct',
          blockNumber: event.log.blockNumber,
          status: 'success'
        },
        { upsert: true }
      );

      // Audit Log
      await AuditLog.create({
        actor: buyer.toLowerCase(),
        action: 'ORDER_PURCHASED',
        target: order._id.toString(),
        metadata: { blockchainOrderId: Number(orderId), value: ethers.formatEther(totalPrice) }
      });

      // Notification to Buyer
      await Notification.create({
        recipient: buyer.toLowerCase(),
        title: 'Order Placed successfully',
        message: `Your payment for order #${orderId} is held securely in the escrow pool.`,
        type: 'success'
      });

      // Notification to Seller
      if (product) {
        await Notification.create({
          recipient: product.seller.toLowerCase(),
          title: 'New Product Purchased',
          message: `Your listing "${product.name}" has been purchased (Order #${orderId}). Please prepare shipment.`,
          type: 'success'
        });
      }

      // Notify via email
      const buyerUser = await User.findOne({ walletAddress: buyer.toLowerCase() });
      if (buyerUser && buyerUser.email) {
        await emailService.sendOrderConfirmation(buyerUser.email, {
          orderId: orderId.toString(),
          productName: product ? product.name : 'Unknown Product',
          quantity: quantity.toString(),
          totalPrice: ethers.formatEther(totalPrice),
          currency: 'ETH'
        });
      }
    } catch (error) {
      logger.error('Handle ProductPurchased error:', error);
    }
  }

  async handleOrderStatusUpdated(orderId, status, event) {
    try {
      logger.info(`OrderStatusUpdated event: orderId=${orderId}, status=${status}`);
      const statusMap = {
        0: 'pending',
        1: 'confirmed',
        2: 'shipped',
        3: 'delivered',
        4: 'disputed',
        5: 'resolved',
        6: 'cancelled',
        7: 'refunded'
      };

      const dbStatus = statusMap[status];
      const order = await Order.findOneAndUpdate(
        { blockchainOrderId: Number(orderId) },
        { status: dbStatus },
        { new: true }
      );

      if (order) {
        // Notifications
        await Notification.create({
          recipient: order.buyer.toLowerCase(),
          title: 'Order Status Changed',
          message: `Your order #${orderId} is now marked as: "${dbStatus.toUpperCase()}".`,
          type: 'info'
        });
        await Notification.create({
          recipient: order.seller.toLowerCase(),
          title: 'Order Status Changed',
          message: `Order #${orderId} status has been updated to: "${dbStatus.toUpperCase()}".`,
          type: 'info'
        });

        // Email dispatching
        const buyerUser = await User.findOne({ walletAddress: order.buyer });
        if (buyerUser && buyerUser.email) {
          if (dbStatus === 'shipped') {
            await emailService.sendOrderShipped(buyerUser.email, {
              orderId: orderId.toString(),
              trackingNumber: order.shippingInfo?.trackingNumber || 'N/A',
              carrier: order.shippingInfo?.carrier || 'Standard'
            });
          }
        }
      }
    } catch (error) {
      logger.error('Handle OrderStatusUpdated error:', error);
    }
  }

  async handleSellerVerified(seller, event) {
    try {
      logger.info(`SellerVerified event: seller=${seller}`);
      await User.findOneAndUpdate(
        { walletAddress: seller.toLowerCase() },
        { $addToSet: { roles: 'seller' }, isVerified: true }
      );

      await Notification.create({
        recipient: seller.toLowerCase(),
        title: 'Seller Role Granted',
        message: 'Your cryptographic seller verification completed successfully.',
        type: 'success'
      });
    } catch (error) {
      logger.error('Handle SellerVerified error:', error);
    }
  }

  async handleEscrowCreated(escrowId, orderId, buyer, seller, amount, event) {
    try {
      logger.info(`EscrowCreated event: escrowId=${escrowId}, orderId=${orderId}`);
      await Order.findOneAndUpdate(
        { blockchainOrderId: Number(orderId) },
        { escrowId: Number(escrowId) }
      );

      await Notification.create({
        recipient: buyer.toLowerCase(),
        title: 'Escrow Pool Activated',
        message: `Escrow ID #${escrowId} is now monitoring Order #${orderId}.`,
        type: 'info'
      });
    } catch (error) {
      logger.error('Handle EscrowCreated error:', error);
    }
  }

  async handleFundsReleased(escrowId, to, amount, event) {
    try {
      logger.info(`FundsReleased event: escrowId=${escrowId}, to=${to}`);
      const order = await Order.findOneAndUpdate(
        { escrowId: Number(escrowId) },
        { status: 'delivered' },
        { new: true }
      ).populate('product');

      if (order) {
        // Notifications
        await Notification.create({
          recipient: order.buyer.toLowerCase(),
          title: 'Escrow Funds Released',
          message: `Escrow funds for order #${order.blockchainOrderId} have been released to the merchant.`,
          type: 'success'
        });

        await Notification.create({
          recipient: order.seller.toLowerCase(),
          title: 'Payout Dispatched',
          message: `Payout for order #${order.blockchainOrderId} of ${order.totalPrice} ETH has been credited.`,
          type: 'success'
        });

        // Audit Log
        await AuditLog.create({
          actor: order.buyer.toLowerCase(),
          action: 'ESCROW_RELEASED',
          target: order._id.toString(),
          metadata: { escrowId: Number(escrowId), to: to.toLowerCase(), amount: order.totalPrice }
        });

        const buyerUser = await User.findOne({ walletAddress: order.buyer });
        if (buyerUser && buyerUser.email) {
          await emailService.sendReviewRequest(buyerUser.email, order.blockchainOrderId.toString(), order.product?.name || 'purchased product');
        }
      }
    } catch (error) {
      logger.error('Handle FundsReleased error:', error);
    }
  }

  async handleDisputeRaised(escrowId, reason, event) {
    try {
      logger.info(`DisputeRaised event: escrowId=${escrowId}`);
      const order = await Order.findOneAndUpdate(
        { escrowId: Number(escrowId) },
        { status: 'disputed' },
        { new: true }
      );

      if (order) {
        // Notifications
        await Notification.create({
          recipient: order.buyer.toLowerCase(),
          title: 'Dispute Raised',
          message: `Dispute opened for order #${order.blockchainOrderId}. Moderator audit pending.`,
          type: 'warning'
        });

        await Notification.create({
          recipient: order.seller.toLowerCase(),
          title: 'Dispute Opened against You',
          message: `Buyer has opened a dispute on order #${order.blockchainOrderId}. Details: ${reason}`,
          type: 'error'
        });

        // Audit Log
        await AuditLog.create({
          actor: order.buyer.toLowerCase(),
          action: 'DISPUTE_RAISED',
          target: order._id.toString(),
          metadata: { escrowId: Number(escrowId), reason }
        });

        const sellerUser = await User.findOne({ walletAddress: order.seller });
        if (sellerUser && sellerUser.email) {
          await emailService.sendDisputeNotification(sellerUser.email, order.blockchainOrderId.toString(), reason);
        }
      }
    } catch (error) {
      logger.error('Handle DisputeRaised error:', error);
    }
  }

  async handleDisputeResolved(escrowId, buyerRefund, sellerPayment, event) {
    try {
      logger.info(`DisputeResolved event: escrowId=${escrowId}`);
      const order = await Order.findOneAndUpdate(
        { escrowId: Number(escrowId) },
        { status: 'resolved' },
        { new: true }
      );

      if (order) {
        // Notification
        await Notification.create({
          recipient: order.buyer.toLowerCase(),
          title: 'Dispute Resolved',
          message: `Dispute for order #${order.blockchainOrderId} has been settled. Refund: ${ethers.formatEther(buyerRefund)} ETH.`,
          type: 'success'
        });
        await Notification.create({
          recipient: order.seller.toLowerCase(),
          title: 'Dispute Resolved',
          message: `Dispute for order #${order.blockchainOrderId} has been settled. Paid: ${ethers.formatEther(sellerPayment)} ETH.`,
          type: 'success'
        });

        // Audit Log
        await AuditLog.create({
          actor: 'Escrow Contract',
          action: 'DISPUTE_RESOLVED_ONCHAIN',
          target: order._id.toString(),
          metadata: {
            escrowId: Number(escrowId),
            buyerRefund: ethers.formatEther(buyerRefund),
            sellerPayment: ethers.formatEther(sellerPayment)
          }
        });
      }
    } catch (error) {
      logger.error('Handle DisputeResolved error:', error);
    }
  }

  async handleReviewSubmitted(reviewId, orderId, reviewer, seller, rating, timestamp, event) {
    try {
      logger.info(`ReviewSubmitted event: reviewId=${reviewId}, orderId=${orderId}, reviewer=${reviewer}`);
      const order = await Order.findOne({ blockchainOrderId: Number(orderId) });

      await Review.create({
        reviewer: reviewer.toLowerCase(),
        seller: seller.toLowerCase(),
        product: order ? order.product : null,
        order: order ? order._id : null,
        rating: Number(rating),
        comment: 'Submitted on-chain',
        ipfsMetadataHash: 'On-Chain Review',
        blockchainReviewId: Number(reviewId)
      });

      await Notification.create({
        recipient: seller.toLowerCase(),
        title: 'New Review Received',
        message: `You received a ${rating}-star feedback review for order #${orderId}.`,
        type: 'success'
      });
    } catch (error) {
      logger.error('Handle ReviewSubmitted error:', error);
    }
  }

  async handleReputationUpdated(seller, totalReviews, averageRating, event) {
    try {
      logger.info(`ReputationUpdated event: seller=${seller}, totalReviews=${totalReviews}, averageRating=${averageRating}`);
      const avg = Number(averageRating) / 100; // Scaled by 100 on-chain

      await User.findOneAndUpdate(
        { walletAddress: seller.toLowerCase() },
        {
          'reputation.totalReviews': Number(totalReviews),
          'reputation.averageRating': avg,
          'reputation.score': Math.round(avg * 20)
        }
      );
    } catch (error) {
      logger.error('Handle ReputationUpdated error:', error);
    }
  }
}

module.exports = new BlockchainService();
