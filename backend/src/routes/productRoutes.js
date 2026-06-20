const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const productController = require('../controllers/productController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const { createProductLimiter } = require('../middleware/rateLimiter');

// GET /api/v1/products
router.get('/',
  productController.getProducts.bind(productController)
);

// GET /api/v1/products/:id
router.get('/:id',
  productController.getProduct.bind(productController)
);

// POST /api/v1/products
router.post('/',
  auth,
  createProductLimiter,
  [
    body('name').trim().isLength({ min: 3, max: 200 }).withMessage('Name must be 3-200 characters'),
    body('description').trim().isLength({ max: 5000 }).withMessage('Description too long'),
    body('price').isFloat({ min: 0.0001 }).withMessage('Invalid price'),
    body('category').isIn(['Electronics', 'Fashion', 'Collectibles', 'Gaming', 'NFTs', 'Art', 'Books', 'Digital Products', 'Software', 'Services', 'Domains', 'Assets', 'Clothing', 'Home', 'Other']),
    body('quantity').optional().isInt({ min: 1 })
  ],
  productController.createProduct.bind(productController)
);

// PUT /api/v1/products/:id
router.put('/:id',
  auth,
  productController.updateProduct.bind(productController)
);

// POST /api/v1/products/upload-images
router.post('/upload-images',
  auth,
  upload.array('images', 5),
  productController.uploadImages.bind(productController)
);

module.exports = router;
