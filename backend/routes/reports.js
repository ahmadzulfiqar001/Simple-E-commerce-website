const express = require('express');
const { getSalesReport, getTopProducts, getTopCustomers } = require('../controllers/reportController');
const { protect, adminOnly } = require('../middleware/auth');
const router = express.Router();

router.use(protect, adminOnly);
router.get('/sales', getSalesReport);
router.get('/top-products', getTopProducts);
router.get('/customers', getTopCustomers);

module.exports = router;
