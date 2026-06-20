const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const auth = require('../middleware/auth');

router.use(auth);

// POST /api/v1/orders
router.post('/', orderController.createOrder);

// GET /api/v1/orders
router.get('/', orderController.getOrders);

// GET /api/v1/orders/:id
router.get('/:id', orderController.getOrder);

// PUT /api/v1/orders/:id/status
router.put('/:id/status', orderController.updateOrderStatus);

// POST /api/v1/orders/:id/dispute
router.post('/:id/dispute', orderController.raiseDispute);

module.exports = router;
