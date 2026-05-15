import { Package } from 'lucide-react';
import { formatPKR } from '../utils/currency';

const STATUS_CONFIG = {
  pending: { color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400', step: 0 },
  processing: { color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', step: 1 },
  shipped: { color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400', step: 2 },
  delivered: { color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', step: 3 },
  cancelled: { color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', step: -1 },
};

const STEPS = ['Pending', 'Processing', 'Shipped', 'Delivered'];

export default function OrderCard({ order }) {
  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const step = cfg.step;

  return (
    <div className="card p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Package size={16} className="text-primary-600" />
            <span className="font-mono text-xs text-gray-500">#{order._id?.slice(-8).toUpperCase()}</span>
          </div>
          <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`badge px-3 py-1 font-semibold ${cfg.color}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
          <span className="font-bold text-lg">{formatPKR(order.totalAmount)}</span>
        </div>
      </div>

      {/* Status stepper (not for cancelled) */}
      {order.status !== 'cancelled' && (
        <div className="flex items-center gap-1">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${i <= step ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className="text-xs text-gray-400 mt-0.5 hidden sm:block">{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`h-0.5 flex-1 transition-colors ${i < step ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'}`} />}
            </div>
          ))}
        </div>
      )}

      {/* Items */}
      <div className="space-y-2">
        {order.items?.slice(0, 3).map((item, i) => (
          <div key={i} className="flex items-center gap-3">
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100 flex-shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-lg flex-shrink-0">📦</div>
            )}
            <span className="text-sm flex-1 line-clamp-1">{item.name}</span>
            <span className="text-sm text-gray-500">×{item.quantity}</span>
            <span className="text-sm font-semibold">{formatPKR(item.priceAtPurchase * item.quantity)}</span>
          </div>
        ))}
        {order.items?.length > 3 && (
          <p className="text-xs text-gray-400 text-right">+{order.items.length - 3} more items</p>
        )}
      </div>
    </div>
  );
}
