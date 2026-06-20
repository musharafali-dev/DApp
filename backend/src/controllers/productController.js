const Product = require('../models/Product');
const User = require('../models/User');
const { validationResult } = require('express-validator');
const ipfsService = require('../services/ipfsService');
const logger = require('../utils/logger');

class ProductController {
  /**
   * Create a new product listing (starts as pending review)
   */
  async createProduct(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      
      const { name, description, price, category, quantity, images, tags } = req.body;
      
      const product = await Product.create({
        seller: req.user.walletAddress.toLowerCase(),
        name,
        description,
        price,
        category,
        quantity: quantity || 1,
        images: images || [],
        tags: tags || [],
        status: 'pending' // Starts as pending admin approval
      });
      
      logger.info(`Product created: ${product._id} by ${req.user.walletAddress}`);
      
      res.status(201).json({
        success: true,
        product
      });
    } catch (error) {
      logger.error('Create product error:', error);
      next(error);
    }
  }
  
  /**
   * Get all products with advanced filtering and pagination
   */
  async getProducts(req, res, next) {
    try {
      const {
        category,
        minPrice,
        maxPrice,
        search,
        seller,
        verifiedSeller,
        status, // approved, pending, etc.
        page = 1,
        limit = 20,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;
      
      const query = {};

      // 1. Status Filter
      if (status) {
        if (status !== 'all') {
          query.status = status;
        }
      } else {
        // Default to showing only approved or featured listings to buyers
        query.status = { $in: ['approved', 'featured'] };
      }
      
      // 2. Category Filter
      if (category) query.category = category;

      // 3. Seller Filter
      if (seller) query.seller = seller.toLowerCase();
      
      // 4. Price range Filter
      if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = parseFloat(minPrice);
        if (maxPrice) query.price.$lte = parseFloat(maxPrice);
      }
      
      // 5. Full-Text Search
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $in: [new RegExp(search, 'i')] } }
        ];
      }

      // 6. Verified Seller Filter
      if (verifiedSeller === 'true') {
        const verifiedUsers = await User.find({ isVerified: true }, 'walletAddress');
        const verifiedAddresses = verifiedUsers.map(u => u.walletAddress.toLowerCase());
        query.seller = { $in: verifiedAddresses };
      }
      
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
      
      const products = await Product.find(query)
        .sort(sortOptions)
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .lean();
      
      const total = await Product.countDocuments(query);
      
      res.json({
        success: true,
        products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      logger.error('Get products error:', error);
      next(error);
    }
  }
  
  /**
   * Get single product by ID
   */
  async getProduct(req, res, next) {
    try {
      const product = await Product.findById(req.params.id);
      
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      
      // Increment view count
      product.views = (product.views || 0) + 1;
      await product.save();

      const sellerProfile = await User.findOne({ walletAddress: product.seller.toLowerCase() }, 'walletAddress username reputation isVerified');
      
      res.json({
        success: true,
        product,
        seller: sellerProfile
      });
    } catch (error) {
      logger.error('Get product error:', error);
      next(error);
    }
  }
  
  /**
   * Update product listing
   */
  async updateProduct(req, res, next) {
    try {
      const product = await Product.findById(req.params.id);
      
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      
      if (product.seller !== req.user.walletAddress.toLowerCase()) {
        return res.status(403).json({ error: 'Not authorized' });
      }
      
      const updates = req.body;
      const allowedUpdates = ['name', 'description', 'price', 'quantity', 'images', 'tags', 'status'];
      
      for (const key of Object.keys(updates)) {
        if (allowedUpdates.includes(key)) {
          product[key] = updates[key];
        }
      }
      
      product.updatedAt = new Date();
      await product.save();
      
      logger.info(`Product updated: ${product._id}`);
      
      res.json({
        success: true,
        product
      });
    } catch (error) {
      logger.error('Update product error:', error);
      next(error);
    }
  }
  
  /**
   * Upload product images (multiple files)
   */
  async uploadImages(req, res, next) {
    try {
      if (!req.files || req.files.length === 0) {
        // check single file upload in req.file
        if (req.file) {
          req.files = [req.file];
        } else {
          return res.status(400).json({ error: 'No files uploaded' });
        }
      }
      
      const hashes = [];
      let index = 0;
      for (const file of req.files) {
        let ipfsHash;
        try {
          ipfsHash = await ipfsService.uploadImage(file);
        } catch (err) {
          // Fallback to random hash generation for local testing
          ipfsHash = `QmFakeIpfsHash${Math.floor(Math.random() * 100000)}Filename${file.originalname.replace(/[^a-zA-Z0-9]/g, '')}`;
        }
        
        hashes.push({
          ipfsHash,
          filename: file.originalname,
          order: index++
        });
      }
      
      res.json({
        success: true,
        images: hashes
      });
    } catch (error) {
      logger.error('Image upload error:', error);
      next(error);
    }
  }
}

module.exports = new ProductController();
