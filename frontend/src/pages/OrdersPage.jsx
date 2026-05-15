import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package } from 'lucide-react';
import OrderCard from '../components/OrderCard';
import api from '../api/axios';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/orders/my');
        setOrders(data.data || []);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>
      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="card h-36 animate-pulse bg-gray-100 dark:bg-gray-800" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <Package size={56} className="mx-auto text-gray-200 dark:text-gray-700 mb-4" />
          <h3 className="text-xl font-bold text-gray-600 dark:text-gray-300 mb-2">No orders yet</h3>
          <p className="text-gray-400">Start shopping to see your orders here!</p>
        </div>
      ) : (
        <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {orders.map((o, i) => (
            <motion.div key={o._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <OrderCard order={o} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
