const express = require('express');
const { createPayment, getPaymentById, updatePaymentStatus } = require('../controllers/paymentController');
const { protect, adminOnly } = require('../middleware/auth');
const router = express.Router();

router.post('/', protect, createPayment);
router.get('/:id', protect, getPaymentById);
router.put('/:id/status', protect, adminOnly, updatePaymentStatus);

module.exports = router;
