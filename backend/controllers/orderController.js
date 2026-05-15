const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

exports.placeOrder = async (req, res, next) => {
  try {
    const { shippingAddress } = req.body;
    if (!shippingAddress) return res.status(400).json({ success: false, message: 'Shipping address required' });

    const user = await User.findById(req.user._id).populate('cartItems.product');
    if (!user.cartItems || user.cartItems.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    let totalAmount = 0;
    const orderItems = [];
    for (const item of user.cartItems) {
      const prod = await Product.findById(item.product._id);
      if (!prod || prod.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${prod ? prod.name : 'a product'}` });
      }
      orderItems.push({
        product: prod._id, quantity: item.quantity,
        priceAtPurchase: prod.price, name: prod.name, imageUrl: prod.imageUrl,
      });
      totalAmount += prod.price * item.quantity;
      prod.stock -= item.quantity;
      await prod.save();
    }

    const order = await Order.create({ user: req.user._id, items: orderItems, totalAmount, shippingAddress });
    user.cartItems = [];
    await user.save();

    res.status(201).json({ success: true, message: 'Order placed', data: order });
  } catch (err) { next(err); }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (err) { next(err); }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (err) { next(err); }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    res.json({ success: true, data: order });
  } catch (err) { next(err); }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, message: 'Status updated', data: order });
  } catch (err) { next(err); }
};
