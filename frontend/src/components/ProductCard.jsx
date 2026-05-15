import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingCart, Eye } from 'lucide-react';
import StarRating from './StarRating';
import { useCart } from '../context/CartContext';
import { formatPKR } from '../utils/currency';
import { useAuth } from '../context/AuthContext';

const CATEGORY_COLORS = {
  Electronics: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  Clothing: 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
  Books: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  'Home & Kitchen': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Sports: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
};

export default function ProductCard({ product, onViewDetails }) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { user } = useAuth();
  const [imgErr, setImgErr] = useState(false);
  const [cartAnim, setCartAnim] = useState(false);

  const inWishlist = isInWishlist(product._id);

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    setCartAnim(true);
    setTimeout(() => setCartAnim(false), 500);
    await addToCart(product._id, 1);
  };

  const handleWishlist = async (e) => {
    e.stopPropagation();
    await toggleWishlist(product._id);
  };

  const emojis = { Electronics: '💻', Clothing: '👕', Books: '📚', 'Home & Kitchen': '🍳', Sports: '⚽' };

  return (
    <motion.div
      className="card overflow-hidden cursor-pointer group"
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ duration: 0.2 }}
      onClick={() => onViewDetails && onViewDetails(product)}
      id={`product-${product._id}`}
    >
      {/* Image */}
      <div className="relative h-52 overflow-hidden bg-gray-100 dark:bg-gray-800">
        {!imgErr && product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgErr(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">
            {emojis[product.category] || '📦'}
          </div>
        )}
        {/* Overlays */}
        {product.featured && (
          <span className="absolute top-2 left-2 badge bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold px-2 py-0.5">
            ⭐ Featured
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-bold text-lg">Out of Stock</span>
          </div>
        )}
        {/* Wishlist btn */}
        {user && (
          <button
            onClick={handleWishlist}
            className={`absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-sm transition-all duration-200 ${inWishlist ? 'bg-red-500 text-white' : 'bg-white/80 dark:bg-gray-800/80 text-gray-500 hover:text-red-500'}`}
            title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            id={`wishlist-${product._id}`}
          >
            <Heart size={16} fill={inWishlist ? 'currentColor' : 'none'} />
          </button>
        )}
        {/* Quick view */}
        <button
          className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 p-1.5 rounded-full bg-white/80 dark:bg-gray-800/80 text-gray-600 dark:text-gray-300 hover:bg-primary-600 hover:text-white transition-all duration-200"
          onClick={(e) => { e.stopPropagation(); onViewDetails && onViewDetails(product); }}
        >
          <Eye size={14} />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className={`badge text-xs ${CATEGORY_COLORS[product.category] || 'bg-gray-100 text-gray-600'}`}>
            {product.category}
          </span>
          {product.brand && <span className="text-xs text-gray-400">{product.brand}</span>}
        </div>

        <h3 className="font-semibold text-gray-900 dark:text-white text-sm leading-snug line-clamp-2 min-h-[2.5rem]">
          {product.name}
        </h3>

        <div className="flex items-center gap-1.5">
          <StarRating rating={product.avgRating || 0} size={13} />
          <span className="text-xs text-gray-400">({product.numReviews || 0})</span>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">{formatPKR(product.price)}</span>
          </div>
          <span className={`text-xs font-medium ${product.stock > 10 ? 'text-emerald-600' : product.stock > 0 ? 'text-amber-500' : 'text-red-500'}`}>
            {product.stock > 10 ? 'In Stock' : product.stock > 0 ? `${product.stock} left` : 'Out of Stock'}
          </span>
        </div>

        <motion.button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          animate={cartAnim ? { scale: [1, 1.15, 1] } : {}}
          className="btn-primary w-full flex items-center justify-center gap-2 text-sm py-2 mt-1"
          id={`add-to-cart-${product._id}`}
        >
          <ShoppingCart size={15} />
          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </motion.button>
      </div>
    </motion.div>
  );
}
