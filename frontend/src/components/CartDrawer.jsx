import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';
import { formatPKR } from '../utils/currency';

export default function CartDrawer({ isOpen, onClose }) {
  const { cartItems, cartTotal, updateQty, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  const subtotal = cartTotal;
  const shipping = subtotal > 50 ? 0 : 5.99;
  const tax = subtotal * 0.08;
  const grand = subtotal + shipping + tax;

  const handleCheckout = () => { onClose(); navigate('/checkout'); };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white dark:bg-gray-950 shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <ShoppingBag size={20} className="text-primary-600" />
                <h2 className="text-lg font-bold">Shopping Cart</h2>
                {cartItems.length > 0 && (
                  <span className="badge bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                    {cartItems.length}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {cartItems.length > 0 && (
                  <button onClick={clearCart} className="text-xs text-red-500 hover:text-red-600 flex items-center gap-1">
                    <Trash2 size={12} /> Clear
                  </button>
                )}
                <button onClick={onClose} className="btn-ghost p-2" id="cart-close">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center gap-3">
                  <ShoppingBag size={56} className="text-gray-200 dark:text-gray-700" />
                  <p className="font-semibold text-gray-500">Your cart is empty</p>
                  <button onClick={onClose} className="btn-primary text-sm px-6">Browse Products</button>
                </div>
              ) : (
                cartItems.map((item) => {
                  const p = item.product;
                  if (!p) return null;
                  return (
                    <motion.div
                      key={item._id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800"
                      id={`cart-item-${p._id}`}
                    >
                      <img
                        src={p.imageUrl || ''}
                        alt={p.name}
                        className="w-16 h-16 object-cover rounded-lg bg-gray-200 flex-shrink-0"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm line-clamp-1">{p.name}</p>
                        <p className="text-primary-600 font-bold text-sm mt-0.5">{formatPKR(p.price)}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => updateQty(p._id, item.quantity - 1)}
                            className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 text-sm font-bold flex items-center justify-center hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
                            id={`qty-dec-${p._id}`}
                          >−</button>
                          <span className="font-semibold w-6 text-center text-sm">{item.quantity}</span>
                          <button
                            onClick={() => updateQty(p._id, item.quantity + 1)}
                            className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 text-sm font-bold flex items-center justify-center hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
                            id={`qty-inc-${p._id}`}
                          >+</button>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <button
                          onClick={() => removeFromCart(p._id)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                          id={`remove-${p._id}`}
                        >
                          <X size={14} />
                        </button>
                        <p className="font-bold text-sm">{formatPKR(p.price * item.quantity)}</p>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Summary */}
            {cartItems.length > 0 && (
              <div className="border-t border-gray-100 dark:border-gray-800 p-5 space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-gray-500">
                    <span>Subtotal</span><span>{formatPKR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Shipping</span>
                    <span className={shipping === 0 ? 'text-emerald-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : formatPKR(shipping)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Tax (8%)</span><span>{formatPKR(tax)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-100 dark:border-gray-800">
                    <span>Total</span><span className="text-primary-600">{formatPKR(grand)}</span>
                  </div>
                </div>
                {subtotal <= 50 && (
                  <p className="text-xs text-amber-600 dark:text-amber-400 text-center">
                    Add {formatPKR(50 - subtotal)} more for free shipping!
                  </p>
                )}
                <button
                  onClick={handleCheckout}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                  id="checkout-btn"
                >
                  Proceed to Checkout →
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
