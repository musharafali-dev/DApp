const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  actor: {
    type: String,
    required: true,
    index: true,
    lowercase: true
  },
  action: {
    type: String,
    required: true,
    index: true
  },
  target: {
    type: String,
    required: true,
    index: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
});

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

module.exports = AuditLog;
