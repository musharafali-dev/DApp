const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  seller: {
    type: String,
    required: true,
    ref: 'User',
    index: true
  },
  name: {
    type: String,
    required: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 5000
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'ETH',
    enum: ['ETH', 'MKT', 'USDC']
  },
  category: {
    type: String,
    required: true,
    index: true
  },
  images: [{
    ipfsHash: String,
    filename: String,
    order: Number
  }],
  ipfsMetadataHash: String,
  quantity: {
    type: Number,
    default: 1,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'featured', 'hidden', 'sold', 'archived'],
    default: 'pending',
    index: true
  },
  blockchainProductId: Number,
  tags: [String],
  views: {
    type: Number,
    default: 0
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

productSchema.index({
  name: 'text',
  description: 'text',
  tags: 'text'
});

productSchema.index({ category: 1, price: 1 });
productSchema.index({ seller: 1, status: 1 });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
