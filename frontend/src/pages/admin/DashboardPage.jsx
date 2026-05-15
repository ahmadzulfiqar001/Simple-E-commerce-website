import { useEffect, useState } from 'react';
import { DollarSign, ShoppingBag, Package, Users } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import StatCard from '../../components/StatCard';
import api from '../../api/axios';
import { formatPKR, USD_TO_PKR } from '../../utils/currency';

export default function DashboardPage() {
  const [sales, setSales] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, tRes, cRes, oRes, pRes] = await Promise.all([
          api.get('/reports/sales'),
          api.get('/reports/top-products'),
          api.get('/reports/customers'),
          api.get('/orders'),
          api.get('/products'),
        ]);
        setSales(sRes.data.data);
        setTopProducts(tRes.data.data?.slice(0, 5) || []);
        setTopCustomers(cRes.data.data?.slice(0, 5) || []);
        setRecentOrders(oRes.data.data?.slice(0, 5) || []);
        setProductCount(pRes.data.data?.length || 0);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return (
    <div className="p-6 space-y-4">
      {[...Array(4)].map((_, i) => <div key={i} className="card h-24 animate-pulse bg-gray-100 dark:bg-gray-800" />)}
    </div>
  );

  const STATUS_COLORS = { pending: '#f59e0b', processing: '#3b82f6', shipped: '#8b5cf6', delivered: '#10b981', cancelled: '#ef4444' };

  return (
    <div className="p-6 space-y-8 overflow-auto">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Your store at a glance</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={formatPKR(sales?.totalRevenue || 0)} icon={DollarSign} color="green" />
        <StatCard title="Total Orders" value={sales?.totalOrders || 0} icon={ShoppingBag} color="blue" />
        <StatCard title="Total Products" value={productCount} icon={Package} color="purple" />
        <StatCard title="Avg Order Value" value={formatPKR(sales?.avgOrderValue || 0)} icon={Users} color="orange" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Revenue by month */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4">Monthly Revenue</h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={sales?.revenueByMonth || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={(v) => [formatPKR(v / USD_TO_PKR), 'Revenue']} />
              <Line type="monotone" dataKey="revenue" stroke="#0ea5e9" strokeWidth={2.5} dot={{ fill: '#0ea5e9', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top products bar chart */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4">Top 5 Products</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={topProducts} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v) => [v, 'Units Sold']} />
              <Bar dataKey="totalQuantitySold" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sales by status */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Sales by status table */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4">Sales by Status</h2>
          <div className="space-y-2">
            {(sales?.salesByStatus || []).map(({ status, count, revenue }) => (
              <div key={status} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: STATUS_COLORS[status] || '#94a3b8' }} />
                  <span className="capitalize text-sm font-medium">{status}</span>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <span className="text-gray-500">{count} orders</span>
                  <span className="font-semibold">{formatPKR(revenue)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent orders */}
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4">Recent Orders</h2>
          <div className="space-y-2">
            {recentOrders.map((o) => (
              <div key={o._id} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-800">
                <div>
                  <p className="font-mono text-xs text-gray-400">#{o._id?.slice(-8).toUpperCase()}</p>
                  <p className="text-sm font-medium">{o.user?.name || 'Customer'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold">{formatPKR(o.totalAmount)}</p>
                  <span className={`text-xs font-semibold capitalize ${o.status === 'delivered' ? 'text-emerald-600' : o.status === 'cancelled' ? 'text-red-500' : 'text-amber-500'}`}>{o.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
