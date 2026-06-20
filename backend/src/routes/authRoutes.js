const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

// GET /api/v1/auth/nonce
router.get('/nonce', authController.getNonce);

// POST /api/v1/auth/login
router.post('/login', authController.login);

// GET /api/v1/auth/me
router.get('/me', auth, authController.getMe);

module.exports = router;
