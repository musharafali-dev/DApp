const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

// GET /api/v1/users/:address
router.get('/:address', userController.getProfile);

// PUT /api/v1/users/profile
router.put('/profile', auth, userController.updateProfile);

// POST /api/v1/users/verify/apply
router.post('/verify/apply', auth, userController.applyVerification);

// GET /api/v1/users/transactions
router.get('/transactions', auth, userController.getTransactions);

// GET /api/v1/users/verify/status
router.get('/verify/status', auth, userController.getVerificationStatus);

module.exports = router;
