const express = require('express');
const { body } = require('express-validator');
const { getProducts, getProductById, createProduct, updateProduct, deleteProduct, addReview } = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/auth');
const router = express.Router();

const productValidation = [
  body('name').trim().notEmpty(),
  body('price').isFloat({ min: 0 }),
  body('category').isIn(['Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Sports']),
  body('stock').isInt({ min: 0 }),
];

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', protect, adminOnly, productValidation, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);
router.post('/:id/review', protect, addReview);

module.exports = router;
