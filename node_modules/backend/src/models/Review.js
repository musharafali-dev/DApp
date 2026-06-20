const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  reviewer: {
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
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    maxlength: 1000
  },
  ipfsMetadataHash: String,
  blockchainReviewId: Number,
  isFlagged: {
    type: Boolean,
    default: false
  },
  flags: [{
    reportedBy: String,
    reason: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

reviewSchema.index({ seller: 1, createdAt: -1 });
reviewSchema.index({ reviewer: 1, seller: 1 }, { unique: true });

const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;
