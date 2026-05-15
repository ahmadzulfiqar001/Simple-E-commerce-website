import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import OrderForm from './OrderForm.jsx';

export default function Cart({ isOpen, onClose, onCartChange }) {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  const fetchCart = useCallback(async () => {
    if (!isOpen) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.get('/api/cart');
      setCartItems(data.data || []);
      if (onCartChange) onCartChange(data.data?.length || 0);
    } catch (err) {
      setError('Failed to load cart');
    } finally {
      setLoading(false);
    }
  }, [isOpen]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const updateQuantity = async (productId, newQty) => {
    try {
      if (newQty < 1) {
        await axios.delete(`/api/cart/remove/${productId}`);
      } else {
        await axios.put('/api/cart/update', { productId, quantity: newQty });
      }
      fetchCart();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update cart');
    }
  };

  const removeItem = async (productId) => {
    try {
      await axios.delete(`/api/cart/remove/${productId}`);
      fetchCart();
    } catch (err) {
      setError('Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      await axios.delete('/api/cart/clear');
      setCartItems([]);
      if (onCartChange) onCartChange(0);
    } catch (err) {
      setError('Failed to clear cart');
    }
  };

  const grandTotal = cartItems.reduce((sum, item) => {
    const price = item.product?.price || 0;
    return sum + price * item.quantity;
  }, 0);

  const handleOrderSuccess = (orderId, paymentId) => {
    setOrderSuccess({ orderId, paymentId });
    setCartItems([]);
    setShowOrderForm(false);
    if (onCartChange) onCartChange(0);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="modal-header">
          <h2 className="modal-title">🛒 Shopping Cart</h2>
          <button className="modal-close" onClick={onClose} id="cart-close-btn">✕</button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {orderSuccess ? (
          <div className="success-popup">
            <div className="icon">🎉</div>
            <h3>Order Placed Successfully!</h3>
            <p>Your order has been placed and payment has been initiated.</p>
            <div className="order-ref">Order ID: {orderSuccess.orderId}</div>
            <div className="order-ref" style={{ marginTop: '0.5rem' }}>Payment ID: {orderSuccess.paymentId}</div>
            <button
              className="btn btn-primary"
              style={{ marginTop: '1.5rem' }}
              onClick={() => { setOrderSuccess(null); onClose(); }}
              id="order-done-btn"
            >
              Continue Shopping
            </button>
          </div>
        ) : showOrderForm ? (
          <OrderForm
            cartItems={cartItems}
            total={grandTotal}
            onSuccess={handleOrderSuccess}
            onBack={() => setShowOrderForm(false)}
          />
        ) : loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : cartItems.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Add some products to get started</p>
          </div>
        ) : (
          <>
            <div>
              {cartItems.map(item => {
                const product = item.product;
                if (!product) return null;
                return (
                  <div className="cart-item" key={item._id || product._id} id={`cart-item-${product._id}`}>
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} className="cart-item-img" />
                    ) : (
                      <div className="cart-item-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>📦</div>
                    )}
                    <div className="cart-item-info">
                      <div className="cart-item-name">{product.name}</div>
                      <div className="cart-item-price">${product.price?.toFixed(2)} each</div>
                    </div>
                    <div className="qty-controls">
                      <button className="qty-btn" onClick={() => updateQuantity(product._id, item.quantity - 1)} id={`qty-dec-${product._id}`}>−</button>
                      <span className="qty-value">{item.quantity}</span>
                      <button className="qty-btn" onClick={() => updateQuantity(product._id, item.quantity + 1)} id={`qty-inc-${product._id}`}>+</button>
                    </div>
                    <div style={{ minWidth: '70px', textAlign: 'right', fontWeight: '700' }}>
                      ${(product.price * item.quantity).toFixed(2)}
                    </div>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => removeItem(product._id)}
                      id={`remove-item-${product._id}`}
                    >
                      🗑
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="cart-summary" style={{ marginTop: '1rem' }}>
              <div className="summary-row"><span>Items ({cartItems.length})</span><span>${grandTotal.toFixed(2)}</span></div>
              <div className="summary-row"><span>Shipping</span><span style={{ color: 'var(--success)' }}>Free</span></div>
              <div className="summary-total"><span>Total</span><span>${grandTotal.toFixed(2)}</span></div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                <button className="btn btn-secondary btn-sm" onClick={clearCart} id="clear-cart-btn">Clear Cart</button>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => setShowOrderForm(true)} id="checkout-btn">
                  Proceed to Checkout →
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
