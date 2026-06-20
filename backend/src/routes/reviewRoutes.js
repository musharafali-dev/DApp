const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const auth = require('../middleware/auth');

// GET /api/v1/reviews/product/:id
router.get('/product/:id', reviewController.getProductReviews);

// GET /api/v1/reviews/seller/:address
router.get('/seller/:address', reviewController.getSellerReviews);

// POST /api/v1/reviews
router.post('/', auth, reviewController.submitReview);

// PUT /api/v1/reviews/:id/flag
router.put('/:id/flag', auth, reviewController.flagReview);

module.exports = router;
