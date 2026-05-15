const User = require('../models/User');

exports.getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist', 'name price imageUrl category brand avgRating numReviews stock');
    res.json({ success: true, data: user.wishlist });
  } catch (err) { next(err); }
};

exports.toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const user = await User.findById(req.user._id);
    const idx = user.wishlist.findIndex(id => id.toString() === productId);
    let action;
    if (idx >= 0) { user.wishlist.splice(idx, 1); action = 'removed'; }
    else { user.wishlist.push(productId); action = 'added'; }
    await user.save();
    await user.populate('wishlist', 'name price imageUrl category brand avgRating numReviews stock');
    res.json({ success: true, message: `${action === 'added' ? 'Added to' : 'Removed from'} wishlist`, data: { wishlist: user.wishlist, action } });
  } catch (err) { next(err); }
};
