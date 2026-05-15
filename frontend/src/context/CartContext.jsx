import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [wishlist, setWishlist] = useState([]);

  const fetchCart = useCallback(async () => {
    if (!user) { setCartItems([]); return; }
    try {
      setLoading(true);
      const { data } = await api.get('/cart');
      setCartItems(data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [user]);

  const fetchWishlist = useCallback(async () => {
    if (!user) { setWishlist([]); return; }
    try {
      const { data } = await api.get('/wishlist');
      setWishlist(data.data || []);
    } catch (e) { console.error(e); }
  }, [user]);

  useEffect(() => { fetchCart(); fetchWishlist(); }, [fetchCart, fetchWishlist]);

  const addToCart = async (productId, quantity = 1) => {
    try {
      const { data } = await api.post('/cart/add', { productId, quantity });
      setCartItems(data.data);
      toast.success('Added to cart!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add'); }
  };

  const updateQty = async (productId, quantity) => {
    try {
      const { data } = await api.put('/cart/update', { productId, quantity });
      setCartItems(data.data);
    } catch (err) { toast.error('Failed to update cart'); }
  };

  const removeFromCart = async (productId) => {
    try {
      const { data } = await api.delete(`/cart/remove/${productId}`);
      setCartItems(data.data);
      toast.success('Removed from cart');
    } catch (err) { toast.error('Failed to remove'); }
  };

  const clearCart = async () => {
    try { await api.delete('/cart/clear'); setCartItems([]); } catch (e) { console.error(e); }
  };

  const toggleWishlist = async (productId) => {
    try {
      const { data } = await api.post('/wishlist/toggle', { productId });
      setWishlist(data.data.wishlist || []);
      toast.success(data.message);
    } catch (err) { toast.error('Failed to update wishlist'); }
  };

  const isInWishlist = (productId) => wishlist.some(p => (p._id || p) === productId);
  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0);
  const cartTotal = cartItems.reduce((s, i) => s + (i.product?.price || 0) * i.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, cartCount, cartTotal, loading, wishlist, addToCart, updateQty, removeFromCart, clearCart, toggleWishlist, isInWishlist, fetchCart, fetchWishlist }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
};
