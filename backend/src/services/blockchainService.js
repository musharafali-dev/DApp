const { ethers } = require('ethers');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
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
        product.status = 'active';
        await product.save();
      } else {
        product = await Product.create({
          seller: seller.toLowerCase(),
          name,
          description: 'Listed via blockchain transaction',
          price: parseFloat(ethers.formatEther(price)),
          category: 'Other',
          quantity: 1,
          status: 'active',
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
      await Product.findOneAndUpdate(
        { blockchainProductId: Number(productId) },
        { status: 'inactive' }
      );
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
      await Order.findOneAndUpdate(
        { escrowId: Number(escrowId) },
        { status: 'resolved' }
      );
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
    } catch (error) {
      logger.error('Handle ReviewSubmitted error:', error);
    }
  }

  async handleReputationUpdated(seller, totalReviews, averageRating, event) {
    try {
      logger.info(`ReputationUpdated event: seller=${seller}, totalReviews=${totalReviews}, averageRating=${averageRating}`);
      const avg = Number(averageRating) / 100; // Average rating was scaled by 100
      
      await User.findOneAndUpdate(
        { walletAddress: seller.toLowerCase() },
        {
          'reputation.totalReviews': Number(totalReviews),
          'reputation.averageRating': avg,
          'reputation.score': Math.round(avg * 20) // Scale to 100 max
        }
      );
    } catch (error) {
      logger.error('Handle ReputationUpdated error:', error);
    }
  }
}

module.exports = new BlockchainService();
