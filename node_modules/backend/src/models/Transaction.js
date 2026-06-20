const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  hash: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  from: {
    type: String,
    required: true,
    index: true,
    lowercase: true
  },
  to: {
    type: String,
    required: true,
    index: true,
    lowercase: true
  },
  value: String,
  methodName: String,
  blockNumber: Number,
  timestamp: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['pending', 'success', 'failed'],
    default: 'pending'
  }
});

transactionSchema.index({ from: 1, timestamp: -1 });
transactionSchema.index({ to: 1, timestamp: -1 });

const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = Transaction;
