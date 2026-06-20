const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  buyer: {
    type: String,
    required: true,
    index: true,
    lowercase: true
  },
  seller: {
    type: String,
    required: true,
    index: true,
    lowercase: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  totalPrice: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'ETH'
  },
  escrowId: {
    type: Number,
    index: true
  },
  blockchainOrderId: {
    type: Number,
    index: true
  },
  status: {
    type: String,
    enum: [
      'pending',
      'confirmed',
      'shipped',
      'delivered',
      'disputed',
      'resolved',
      'cancelled',
      'refunded'
    ],
    default: 'pending',
    index: true
  },
  shippingInfo: {
    address: String,
    trackingNumber: String,
    carrier: String
  },
  transactionHash: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

orderSchema.index({ buyer: 1, status: 1 });
orderSchema.index({ seller: 1, createdAt: -1 });

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
