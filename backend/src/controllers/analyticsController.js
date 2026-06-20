const AnalyticsEvent = require('../models/AnalyticsEvent');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const logger = require('../utils/logger');

class AnalyticsController {
  /**
   * Log an analytics event (view, click, cart_add)
   */
  async logEvent(req, res, next) {
    try {
      const { eventType, productId, sellerAddress, price } = req.body;
      if (!eventType) {
        return res.status(400).json({ error: 'Event type required' });
      }

      const event = await AnalyticsEvent.create({
        eventType,
        productId,
        buyerAddress: req.user ? req.user.walletAddress.toLowerCase() : null,
        sellerAddress: sellerAddress ? sellerAddress.toLowerCase() : null,
        price: price ? parseFloat(price) : 0,
        timestamp: new Date()
      });

      res.status(201).json({ success: true, event });
    } catch (error) {
      logger.error('Log analytics event error:', error);
      next(error);
    }
  }

  /**
   * Get analytics aggregates for admin / dashboards
   */
  async getDashboardMetrics(req, res, next) {
    try {
      const orders = await Order.find();
      const events = await AnalyticsEvent.find();

      // Basic count metrics
      const totalViews = events.filter(e => e.eventType === 'view').length;
      const totalPurchases = events.filter(e => e.eventType === 'purchase').length || orders.length;
      const totalCartAdds = events.filter(e => e.eventType === 'cart_add').length;

      // Conversion rates
      const conversionRate = totalViews > 0 ? parseFloat(((totalPurchases / totalViews) * 100).toFixed(2)) : 0;
      const cartConversionRate = totalCartAdds > 0 ? parseFloat(((totalPurchases / totalCartAdds) * 100).toFixed(2)) : 0;

      // Revenue aggregate
      const totalRevenue = orders
        .filter(o => ['delivered', 'resolved'].includes(o.status))
        .reduce((sum, o) => sum + o.totalPrice, 0);

      // Top Selling Products
      const productSales = {};
      orders.forEach(o => {
        if (o.product) {
          productSales[o.product.toString()] = (productSales[o.product.toString()] || 0) + o.quantity;
        }
      });

      const topProductsRaw = Object.entries(productSales)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

      const topProducts = [];
      for (const [prodId, salesCount] of topProductsRaw) {
        const prod = await Product.findById(prodId, 'name price category');
        if (prod) {
          topProducts.push({
            name: prod.name,
            price: prod.price,
            category: prod.category,
            salesCount
          });
        }
      }

      // Top Sellers
      const sellerSales = {};
      orders.forEach(o => {
        sellerSales[o.seller] = (sellerSales[o.seller] || 0) + o.totalPrice;
      });

      const topSellersRaw = Object.entries(sellerSales)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

      const topSellers = [];
      for (const [sellerAddr, totalSales] of topSellersRaw) {
        const user = await User.findOne({ walletAddress: sellerAddr }, 'username profileImage');
        topSellers.push({
          walletAddress: sellerAddr,
          username: user ? user.username : 'Unknown Merchant',
          profileImage: user ? user.profileImage : null,
          totalSales: parseFloat(totalSales.toFixed(4))
        });
      }

      // User retention: count users with multiple purchases
      const buyerPurchases = {};
      orders.forEach(o => {
        buyerPurchases[o.buyer] = (buyerPurchases[o.buyer] || 0) + 1;
      });
      const returningBuyersCount = Object.values(buyerPurchases).filter(count => count > 1).length;
      const totalBuyersCount = Object.keys(buyerPurchases).length;
      const userRetention = totalBuyersCount > 0 ? parseFloat(((returningBuyersCount / totalBuyersCount) * 100).toFixed(2)) : 0;

      res.json({
        success: true,
        metrics: {
          views: totalViews,
          purchases: totalPurchases,
          cartAdds: totalCartAdds,
          conversionRate,
          cartConversionRate,
          totalRevenue: parseFloat(totalRevenue.toFixed(4)),
          userRetention,
          topProducts,
          topSellers
        }
      });
    } catch (error) {
      logger.error('Get dashboard metrics error:', error);
      next(error);
    }
  }
}

module.exports = new AnalyticsController();
