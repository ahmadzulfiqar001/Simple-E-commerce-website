import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import FilterBar from '../components/FilterBar';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import Skeleton from '../components/Skeleton';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

export default function HomePage({ searchValue, onSearchChange }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [filters, setFilters] = useState({ category: '', minPrice: '', maxPrice: '', sort: 'newest' });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      if (searchValue) params.search = searchValue;
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await api.get('/products', { params });
      setProducts(data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filters, searchValue]);

  const fetchFeatured = async () => {
    try {
      const { data } = await api.get('/products', { params: { featured: 'true' } });
      setFeatured(data.data?.slice(0, 4) || []);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => { fetchFeatured(); }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-12">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 via-primary-700 to-accent-600 text-white p-8 md:p-12"
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-12 w-40 h-40 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-4 left-8 w-56 h-56 bg-white rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-xl">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={18} className="text-amber-300" />
            <span className="text-primary-200 text-sm font-semibold uppercase tracking-wider">New Arrivals Every Week</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black leading-tight mb-4">
            Discover Products<br />
            <span className="text-amber-300">You'll Love</span>
          </h1>
          <p className="text-primary-200 text-lg mb-8 leading-relaxed">
            Shop thousands of curated products across Electronics, Clothing, Books, and more — with lightning-fast delivery.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              id="hero-shop-now"
              onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-2 bg-white text-primary-700 font-bold px-6 py-3 rounded-xl hover:bg-primary-50 transition-colors"
            >
              Shop Now <ArrowRight size={18} />
            </button>
            {!user && (
              <button onClick={() => navigate('/register')} className="flex items-center gap-2 bg-white/20 hover:bg-white/30 font-semibold px-6 py-3 rounded-xl transition-colors">
                Create Account
              </button>
            )}
          </div>
        </div>
      </motion.section>

      {/* Featured */}
      {featured.length > 0 && !searchValue && !filters.category && (
        <section>
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={20} className="text-primary-600" />
            <h2 className="section-title">Featured Products</h2>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1 snap-x snap-mandatory scrollbar-thin">
            {featured.map(p => (
              <div key={p._id} className="snap-start flex-shrink-0 w-64">
                <ProductCard product={p} onViewDetails={setSelectedProduct} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* All products */}
      <section id="products-section">
        <div className="flex items-center justify-between mb-5">
          <h2 className="section-title">{filters.category || 'All Products'}</h2>
          {!loading && <span className="text-sm text-gray-400">{products.length} products</span>}
        </div>

        <div className="mb-6">
          <FilterBar filters={filters} onChange={setFilters} />
        </div>

        {loading ? (
          <Skeleton count={8} />
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">🔍</p>
            <h3 className="text-xl font-bold text-gray-600 dark:text-gray-300 mb-2">No products found</h3>
            <p className="text-gray-400">Try adjusting your filters</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            <AnimatePresence>
              {products.map((p, i) => (
                <motion.div
                  key={p._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <ProductCard product={p} onViewDetails={setSelectedProduct} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* Product modal */}
      <AnimatePresence>
        {selectedProduct && (
          <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
