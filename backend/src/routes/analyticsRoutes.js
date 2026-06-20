const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const auth = require('../middleware/auth');
const { checkRole } = auth;

// Optional auth for logging events (to track logged-in users vs guest clicks)
router.post('/event', (req, res, next) => {
  // Try to authenticate but proceed if no token
  if (req.header('Authorization')) {
    auth(req, res, next);
  } else {
    next();
  }
}, analyticsController.logEvent);

// Protected metrics route
router.get('/dashboard', auth, checkRole(['admin', 'super-admin', 'moderator']), analyticsController.getDashboardMetrics);

module.exports = router;
