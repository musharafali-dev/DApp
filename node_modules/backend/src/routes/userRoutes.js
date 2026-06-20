const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

// GET /api/v1/users/:address
router.get('/:address', userController.getProfile);

// PUT /api/v1/users/profile
router.put('/profile', auth, userController.updateProfile);

module.exports = router;
