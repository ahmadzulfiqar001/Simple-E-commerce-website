import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, ShoppingCart, Star, Package } from 'lucide-react';
import StarRating from './StarRating';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { formatPKR } from '../utils/currency';
import toast from 'react-hot-toast';

export default function ProductModal({ product, onClose }) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { user } = useAuth();
  const [qty, setQty] = useState(1);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!product) return null;
  const inWishlist = isInWishlist(product._id);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewRating) { toast.error('Please select a rating'); return; }
    setSubmitting(true);
    try {
      await api.post(`/products/${product._id}/review`, { rating: reviewRating, review: reviewText });
      toast.success('Review submitted!');
      setReviewRating(0); setReviewText('');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit review'); }
    finally { setSubmitting(false); }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        >
          {/* Close */}
          <div className="flex justify-end p-4 pb-0">
            <button onClick={onClose} className="btn-ghost p-2" id="product-modal-close"><X size={20} /></button>
          </div>

          <div className="p-6 pt-2 grid md:grid-cols-2 gap-8">
            {/* Left: Image */}
            <div>
              <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-7xl">📦</div>
                )}
              </div>
            </div>

            {/* Right: Details */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="badge bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                    {product.category}
                  </span>
                  {product.brand && <span className="text-sm text-gray-500">{product.brand}</span>}
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">{product.name}</h2>
              </div>

              <div className="flex items-center gap-2">
                <StarRating rating={product.avgRating || 0} size={18} />
                <span className="text-sm text-gray-500">({product.numReviews || 0} reviews)</span>
              </div>

              <p className="text-3xl font-black text-primary-600">{formatPKR(product.price)}</p>

              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${product.stock > 10 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : product.stock > 0 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                <Package size={14} />
                {product.stock > 10 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left` : 'Out of Stock'}
              </div>

              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{product.description}</p>

              {product.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {product.tags.map(t => (
                    <span key={t} className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-500">{t}</span>
                  ))}
                </div>
              )}

              {/* Qty + Cart */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-8 h-8 rounded-lg bg-white dark:bg-gray-700 font-bold text-lg flex items-center justify-center shadow-sm">−</button>
                  <span className="w-8 text-center font-bold">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="w-8 h-8 rounded-lg bg-white dark:bg-gray-700 font-bold text-lg flex items-center justify-center shadow-sm">+</button>
                </div>
                <button
                  onClick={() => { addToCart(product._id, qty); onClose(); }}
                  disabled={product.stock === 0}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                  id="modal-add-to-cart"
                >
                  <ShoppingCart size={16} /> Add to Cart
                </button>
                {user && (
                  <button
                    onClick={() => toggleWishlist(product._id)}
                    className={`p-2.5 rounded-xl border-2 transition-colors ${inWishlist ? 'border-red-500 text-red-500 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-700 text-gray-400 hover:border-red-400 hover:text-red-500'}`}
                    id="modal-wishlist"
                  >
                    <Heart size={18} fill={inWishlist ? 'currentColor' : 'none'} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Reviews section */}
          <div className="px-6 pb-6 border-t border-gray-100 dark:border-gray-800 mt-2 pt-6">
            <h3 className="font-bold text-lg mb-4">Reviews ({product.ratings?.length || 0})</h3>
            <div className="space-y-3 mb-6 max-h-48 overflow-y-auto">
              {product.ratings?.length === 0 && <p className="text-gray-400 text-sm">No reviews yet.</p>}
              {product.ratings?.map((r, i) => (
                <div key={i} className="flex gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <div className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {r.user?.name?.[0] || 'U'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-semibold text-sm">{r.user?.name || 'User'}</span>
                      <StarRating rating={r.rating} size={12} />
                    </div>
                    {r.review && <p className="text-sm text-gray-600 dark:text-gray-400">{r.review}</p>}
                  </div>
                </div>
              ))}
            </div>

            {user && (
              <form onSubmit={handleSubmitReview} className="space-y-3">
                <h4 className="font-semibold text-sm">Write a Review</h4>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">Rating:</span>
                  <StarRating rating={reviewRating} size={20} interactive onRate={setReviewRating} />
                </div>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share your experience..."
                  rows={3}
                  className="input resize-none"
                  id="review-text"
                />
                <button type="submit" disabled={submitting} className="btn-primary text-sm px-6" id="submit-review">
                  {submitting ? 'Submitting…' : 'Submit Review'}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
