import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import StarRating from '../components/StarRating';
import { formatPKR } from '../utils/currency';

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useCart();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-2 mb-6">
        <Heart size={22} className="text-red-500" fill="currentColor" />
        <h1 className="text-2xl font-bold">My Wishlist</h1>
        <span className="badge bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">{wishlist.length}</span>
      </div>

      {wishlist.length === 0 ? (
        <div className="text-center py-20">
          <Heart size={56} className="mx-auto text-gray-200 dark:text-gray-700 mb-4" />
          <h3 className="text-xl font-bold text-gray-600 dark:text-gray-300 mb-2">Your wishlist is empty</h3>
          <p className="text-gray-400">Heart products to save them here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlist.map((product, i) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="card overflow-hidden"
            >
              <div className="relative h-44 bg-gray-100 dark:bg-gray-800 overflow-hidden">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">📦</div>
                )}
                <button
                  onClick={() => toggleWishlist(product._id)}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
                  id={`wishlist-remove-${product._id}`}
                >
                  <Heart size={14} fill="currentColor" />
                </button>
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-semibold text-sm line-clamp-2">{product.name}</h3>
                <StarRating rating={product.avgRating || 0} size={12} />
                <div className="flex items-center justify-between">
                  <span className="font-bold text-primary-600">{formatPKR(product.price)}</span>
                  <span className={`text-xs ${product.stock > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                    {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>
                <button
                  onClick={() => addToCart(product._id, 1)}
                  disabled={product.stock === 0}
                  className="btn-primary w-full flex items-center justify-center gap-2 text-sm py-2"
                  id={`wishlist-add-cart-${product._id}`}
                >
                  <ShoppingCart size={14} /> Add to Cart
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
