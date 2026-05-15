import { useState } from 'react';
import axios from 'axios';

export default function OrderForm({ cartItems, total, onSuccess, onBack }) {
  const [form, setForm] = useState({
    street: '',
    city: '',
    postalCode: '',
    country: '',
    paymentMethod: 'card',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Step 1: Place the order
      const orderPayload = {
        shippingAddress: {
          street: form.street,
          city: form.city,
          postalCode: form.postalCode,
          country: form.country,
        },
      };

      const orderRes = await axios.post('/api/orders', orderPayload);
      if (!orderRes.data.success) {
        throw new Error(orderRes.data.message || 'Order failed');
      }

      const orderId = orderRes.data.data._id;

      // Step 2: Create payment record
      const paymentRes = await axios.post('/api/payments', {
        orderId,
        method: form.paymentMethod,
      });

      if (!paymentRes.data.success) {
        throw new Error(paymentRes.data.message || 'Payment creation failed');
      }

      const paymentId = paymentRes.data.data._id;
      onSuccess(orderId, paymentId);
    } catch (err) {
      const errs = err.response?.data?.errors;
      const msg = err.response?.data?.message || err.message || 'Failed to place order';
      setError(errs ? errs.map(e => e.msg).join(', ') : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        className="btn btn-secondary btn-sm"
        onClick={onBack}
        style={{ marginBottom: '1rem' }}
        id="order-back-btn"
      >
        ← Back to Cart
      </button>

      <div style={{ marginBottom: '1.25rem' }}>
        <h3 className="section-title">📦 Order Summary</h3>
        <ul className="order-items-list">
          {cartItems.map(item => (
            <li className="order-item-row" key={item._id || item.product?._id}>
              <span>{item.product?.name} × {item.quantity}</span>
              <span>${((item.product?.price || 0) * item.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <div className="summary-total" style={{ marginTop: '0.75rem' }}>
          <span>Total</span><span>${total.toFixed(2)}</span>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} id="order-form">
        <h3 className="section-title">🏠 Shipping Address</h3>

        <div className="form-group">
          <label className="form-label" htmlFor="street">Street Address</label>
          <input
            id="street" name="street" type="text"
            className="form-input" placeholder="123 Main St"
            value={form.street} onChange={handleChange} required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="city">City</label>
            <input
              id="city" name="city" type="text"
              className="form-input" placeholder="New York"
              value={form.city} onChange={handleChange} required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="postalCode">Postal Code</label>
            <input
              id="postalCode" name="postalCode" type="text"
              className="form-input" placeholder="10001"
              value={form.postalCode} onChange={handleChange} required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="country">Country</label>
          <input
            id="country" name="country" type="text"
            className="form-input" placeholder="United States"
            value={form.country} onChange={handleChange} required
          />
        </div>

        <h3 className="section-title" style={{ marginTop: '1.25rem' }}>💳 Payment Method</h3>
        <div className="form-group">
          <label className="form-label" htmlFor="paymentMethod">Select Method</label>
          <select
            id="paymentMethod" name="paymentMethod"
            className="form-input form-select"
            value={form.paymentMethod} onChange={handleChange}
          >
            <option value="card">💳 Credit / Debit Card</option>
            <option value="cash">💵 Cash on Delivery</option>
            <option value="bank_transfer">🏦 Bank Transfer</option>
          </select>
        </div>

        <button
          type="submit"
          className="btn btn-success btn-full"
          disabled={loading}
          id="place-order-btn"
        >
          {loading
            ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Placing Order...</>
            : `✅ Place Order — $${total.toFixed(2)}`
          }
        </button>
      </form>
    </div>
  );
}
