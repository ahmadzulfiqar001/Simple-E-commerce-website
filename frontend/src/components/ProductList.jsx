import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import ProductCard from './ProductCard.jsx';

export default function ProductList({ onAddToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ category: '', minPrice: '', maxPrice: '' });
  const [toast, setToast] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filters.category) params.category = filters.category;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      const { data } = await axios.get('/api/products', { params });
      setProducts(data.data || []);
    } catch (err) {
      setError('Failed to load products. Please check if the backend is running.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleAddToCart = async (productId) => {
    try {
      await axios.post('/api/cart/add', { productId, quantity: 1 });
      setToast('✅ Added to cart!');
      setTimeout(() => setToast(''), 2500);
      if (onAddToCart) onAddToCart();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add to cart';
      setToast(`❌ ${msg}`);
      setTimeout(() => setToast(''), 3000);
    }
  };

  const handleFilterChange = (e) => {
    setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const clearFilters = () => setFilters({ category: '', minPrice: '', maxPrice: '' });

  return (
    <div>
      {toast && (
        <div
          className={`alert ${toast.startsWith('✅') ? 'alert-success' : 'alert-error'}`}
          style={{ position: 'fixed', top: '80px', right: '1rem', zIndex: 999, maxWidth: '320px', animation: 'none' }}
        >
          {toast}
        </div>
      )}

      <div className="filters">
        <span className="filter-label">🔍 Filter:</span>
        <input
          id="filter-category"
          name="category"
          className="form-input"
          placeholder="Category..."
          value={filters.category}
          onChange={handleFilterChange}
        />
        <input
          id="filter-min-price"
          name="minPrice"
          type="number"
          className="form-input"
          placeholder="Min Price"
          value={filters.minPrice}
          onChange={handleFilterChange}
          min="0"
        />
        <input
          id="filter-max-price"
          name="maxPrice"
          type="number"
          className="form-input"
          placeholder="Max Price"
          value={filters.maxPrice}
          onChange={handleFilterChange}
          min="0"
        />
        {(filters.category || filters.minPrice || filters.maxPrice) && (
          <button className="btn btn-secondary btn-sm" onClick={clearFilters} id="clear-filters-btn">
            ✕ Clear
          </button>
        )}
      </div>

      {loading ? (
        <div className="loading-center">
          <div className="spinner" />
          <span style={{ color: 'var(--text-muted)' }}>Loading products...</span>
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📭</div>
          <h3>No products found</h3>
          <p>Try adjusting your filters</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map(product => (
            <ProductCard
              key={product._id}
              product={product}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}
