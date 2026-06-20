const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  walletAddress: {
    type: String,
    required: [true, 'Wallet address is required'],
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },
  username: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true
  },
  profileImage: {
    type: String,  // IPFS hash
    default: null
  },
  bio: {
    type: String,
    maxlength: 500
  },
  reputation: {
    score: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    positiveReviews: { type: Number, default: 0 }
  },
  roles: [{
    type: String,
    enum: ['user', 'seller', 'moderator', 'admin', 'super-admin'],
    default: ['user']
  }],
  nonce: {
    type: String,
    default: () => Math.floor(Math.random() * 1000000).toString()
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['active', 'suspended'],
    default: 'active',
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamps
userSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Index for reputation sorting
userSchema.index({ 'reputation.score': -1 });
userSchema.index({ walletAddress: 1 });

const User = mongoose.model('User', userSchema);

module.exports = User;
