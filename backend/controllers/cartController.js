const User = require('../models/User');
const Product = require('../models/Product');

exports.getCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'cartItems.product',
      select: 'name price imageUrl stock category brand',
    });
    res.json({ success: true, data: user.cartItems });
  } catch (err) { next(err); }
};

exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    if (product.stock < quantity) return res.status(400).json({ success: false, message: `Only ${product.stock} in stock` });

    const user = await User.findById(req.user._id);
    const idx = user.cartItems.findIndex(i => i.product.toString() === productId);
    if (idx >= 0) user.cartItems[idx].quantity += Number(quantity);
    else user.cartItems.push({ product: productId, quantity: Number(quantity) });
    await user.save();
    await user.populate({ path: 'cartItems.product', select: 'name price imageUrl stock category brand' });
    res.json({ success: true, message: 'Added to cart', data: user.cartItems });
  } catch (err) { next(err); }
};

exports.updateCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const user = await User.findById(req.user._id);
    const idx = user.cartItems.findIndex(i => i.product.toString() === productId);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Item not in cart' });
    if (Number(quantity) <= 0) user.cartItems.splice(idx, 1);
    else user.cartItems[idx].quantity = Number(quantity);
    await user.save();
    await user.populate({ path: 'cartItems.product', select: 'name price imageUrl stock category brand' });
    res.json({ success: true, message: 'Cart updated', data: user.cartItems });
  } catch (err) { next(err); }
};

exports.removeFromCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.cartItems = user.cartItems.filter(i => i.product.toString() !== req.params.id);
    await user.save();
    await user.populate({ path: 'cartItems.product', select: 'name price imageUrl stock category brand' });
    res.json({ success: true, message: 'Item removed', data: user.cartItems });
  } catch (err) { next(err); }
};

exports.clearCart = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { cartItems: [] });
    res.json({ success: true, message: 'Cart cleared', data: [] });
  } catch (err) { next(err); }
};
