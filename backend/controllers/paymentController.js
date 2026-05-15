const { v4: uuidv4 } = require('uuid');
const Payment = require('../models/Payment');
const Order = require('../models/Order');

exports.createPayment = async (req, res, next) => {
  try {
    const { orderId, method } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    const existing = await Payment.findOne({ order: orderId });
    if (existing) return res.status(400).json({ success: false, message: 'Payment already exists for this order' });

    const payment = await Payment.create({
      order: orderId, user: req.user._id,
      amount: order.totalAmount, method,
      status: 'pending', transactionId: uuidv4(),
    });
    res.status(201).json({ success: true, message: 'Payment created', data: payment });
  } catch (err) { next(err); }
};

exports.getPaymentById = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id).populate('order').populate('user', 'name email');
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    if (req.user.role !== 'admin' && payment.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    res.json({ success: true, data: payment });
  } catch (err) { next(err); }
};

exports.updatePaymentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const payment = await Payment.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    if (status === 'completed') {
      await Order.findByIdAndUpdate(payment.order, { paymentStatus: 'paid', status: 'processing' });
    }
    res.json({ success: true, message: 'Payment status updated', data: payment });
  } catch (err) { next(err); }
};
