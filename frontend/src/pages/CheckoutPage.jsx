import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, DollarSign, Building2, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { formatPKR } from '../utils/currency';

const PAYMENT_METHODS = [
  { value: 'card', label: 'Credit / Debit Card', icon: CreditCard },
  { value: 'cash', label: 'Cash on Delivery', icon: DollarSign },
  { value: 'bank_transfer', label: 'Bank Transfer', icon: Building2 },
];

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [shipping, setShipping] = useState({ fullName: '', street: '', city: '', postalCode: '', country: '', phone: '' });
  const [method, setMethod] = useState('card');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(null);

  const shippingFee = cartTotal > 50 ? 0 : 5.99;
  const tax = cartTotal * 0.08;
  const grand = cartTotal + shippingFee + tax;

  useEffect(() => {
    if (cartItems.length === 0 && !done) navigate('/');
  }, [cartItems, done]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    for (const [k, v] of Object.entries(shipping)) {
      if (k !== 'phone' && !v.trim()) { toast.error(`${k} is required`); return; }
    }
    setLoading(true);
    try {
      const { data: orderData } = await api.post('/orders', { shippingAddress: shipping });
      const orderId = orderData.data._id;
      const { data: payData } = await api.post('/payments', { orderId, method });
      setDone({ orderId, paymentId: payData.data._id });
      await clearCart();
      toast.success('Order placed successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally { setLoading(false); }
  };

  if (done) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} className="text-emerald-600" />
        </motion.div>
        <h2 className="text-2xl font-bold mb-2">Order Confirmed! 🎉</h2>
        <p className="text-gray-500 mb-2">Your order has been placed successfully.</p>
        <div className="card p-4 my-6 text-left space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-gray-500">Order ID:</span><span className="font-mono font-semibold">#{done.orderId.slice(-8).toUpperCase()}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Payment ID:</span><span className="font-mono font-semibold">#{done.paymentId.slice(-8).toUpperCase()}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Total:</span><span className="font-bold text-primary-600">{formatPKR(grand)}</span></div>
        </div>
        <button onClick={() => navigate('/orders')} className="btn-primary px-8 mr-3" id="view-orders-btn">View Orders</button>
        <button onClick={() => navigate('/')} className="btn-secondary px-8" id="continue-shopping-btn">Continue Shopping</button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold mb-8">Checkout</h1>
      <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-8">
        {/* Left: Shipping */}
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-bold mb-4">Shipping Address</h2>
            <div className="space-y-4">
              {[
                { id: 'fullName', label: 'Full Name', placeholder: 'John Doe' },
                { id: 'street', label: 'Street Address', placeholder: '123 Main St' },
                { id: 'city', label: 'City', placeholder: 'New York' },
                { id: 'postalCode', label: 'Postal Code', placeholder: '10001' },
                { id: 'country', label: 'Country', placeholder: 'United States' },
                { id: 'phone', label: 'Phone (Optional)', placeholder: '+1-555-0101' },
              ].map(({ id, label, placeholder }) => (
                <div key={id}>
                  <label className="label" htmlFor={id}>{label}</label>
                  <input id={id} className="input" placeholder={placeholder} value={shipping[id]}
                    onChange={e => setShipping(s => ({ ...s, [id]: e.target.value }))}
                    required={id !== 'phone'} />
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-bold mb-4">Payment Method</h2>
            <div className="space-y-3">
              {PAYMENT_METHODS.map(({ value, label, icon: Icon }) => (
                <label key={value} className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${method === value ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'}`}>
                  <input type="radio" name="method" value={value} checked={method === value} onChange={() => setMethod(value)} className="accent-primary-600" id={`method-${value}`} />
                  <Icon size={18} className={method === value ? 'text-primary-600' : 'text-gray-400'} />
                  <span className={`font-medium text-sm ${method === value ? 'text-primary-700 dark:text-primary-300' : 'text-gray-600 dark:text-gray-400'}`}>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-bold mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4">
              {cartItems.map((item) => {
                const p = item.product;
                if (!p) return null;
                return (
                  <div key={item._id} className="flex items-center gap-3">
                    <img src={p.imageUrl} alt={p.name} className="w-12 h-12 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                      onError={(e) => e.target.style.display = 'none'} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">{p.name}</p>
                      <p className="text-xs text-gray-400">×{item.quantity}</p>
                    </div>
                    <p className="font-semibold text-sm">{formatPKR(p.price * item.quantity)}</p>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-gray-100 dark:border-gray-800 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatPKR(cartTotal)}</span></div>
              <div className="flex justify-between text-gray-500"><span>Shipping</span><span className={shippingFee === 0 ? 'text-emerald-600' : ''}>{shippingFee === 0 ? 'FREE' : formatPKR(shippingFee)}</span></div>
              <div className="flex justify-between text-gray-500"><span>Tax (8%)</span><span>{formatPKR(tax)}</span></div>
              <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-100 dark:border-gray-800">
                <span>Total</span><span className="text-primary-600">{formatPKR(grand)}</span>
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full h-12 text-base font-bold" id="place-order-btn">
            {loading ? <span className="flex items-center justify-center gap-2"><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Placing Order…</span> : `Place Order — ${formatPKR(grand)}`}
          </button>
        </div>
      </form>
    </div>
  );
}
