const mongoose = require('mongoose');

const verificationRequestSchema = new mongoose.Schema({
  user: {
    type: String, // Wallet address of applicant
    required: true,
    index: true,
    lowercase: true
  },
  documentUrls: [{
    type: String, // Document IPFS or local file links
    required: true
  }],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
    index: true
  },
  rejectionReason: {
    type: String,
    default: ''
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

verificationRequestSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

const VerificationRequest = mongoose.model('VerificationRequest', verificationRequestSchema);

module.exports = VerificationRequest;
