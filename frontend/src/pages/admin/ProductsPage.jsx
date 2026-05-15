import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { formatPKR } from '../../utils/currency';

const EMPTY = { name: '', description: '', price: '', category: 'Electronics', stock: '', imageUrl: '', brand: '', featured: false };
const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Sports'];

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products', { params: search ? { search } : {} });
      setProducts(data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search]);

  const openAdd = () => { setForm(EMPTY); setModal('add'); };
  const openEdit = (p) => {
    setForm({ name: p.name, description: p.description, price: p.price, category: p.category, stock: p.stock, imageUrl: p.imageUrl || '', brand: p.brand || '', featured: p.featured || false, _id: p._id });
    setModal('edit');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal === 'add') {
        await api.post('/products', { ...form, price: Number(form.price), stock: Number(form.stock) });
        toast.success('Product created!');
      } else {
        await api.put(`/products/${form._id}`, { ...form, price: Number(form.price), stock: Number(form.stock) });
        toast.success('Product updated!');
      }
      setModal(null);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await api.delete(`/products/${id}`); toast.success('Deleted'); load(); } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-sm text-gray-500">{products.length} total products</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2" id="add-product-btn">
          <Plus size={18} /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input id="product-search" placeholder="Search products..." value={search}
          onChange={e => setSearch(e.target.value)} className="input pl-9" />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 uppercase text-xs tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Product</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3 text-center">Featured</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-4 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" /></td></tr>
                ))
              ) : products.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.imageUrl} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                        onError={(e) => e.target.style.display = 'none'} />
                      <span className="font-medium line-clamp-1 max-w-[180px]">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{p.category}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatPKR(p.price)}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`font-semibold ${p.stock === 0 ? 'text-red-500' : p.stock < 10 ? 'text-amber-500' : 'text-emerald-600'}`}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3 text-center">{p.featured ? '⭐' : '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => openEdit(p)} className="btn-ghost p-1.5" id={`edit-${p._id}`}><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(p._id)} className="btn-ghost p-1.5 hover:text-red-500" id={`delete-${p._id}`}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-6 pb-4 border-b border-gray-100 dark:border-gray-800">
                <h2 className="text-lg font-bold">{modal === 'add' ? 'Add Product' : 'Edit Product'}</h2>
                <button onClick={() => setModal(null)} className="btn-ghost"><X size={18} /></button>
              </div>
              <form onSubmit={handleSave} className="p-6 space-y-4">
                {[
                  { id: 'name', label: 'Name', type: 'text', required: true },
                  { id: 'brand', label: 'Brand', type: 'text' },
                  { id: 'price', label: 'Price ($)', type: 'number', required: true, min: 0, step: '0.01' },
                  { id: 'stock', label: 'Stock', type: 'number', required: true, min: 0 },
                  { id: 'imageUrl', label: 'Image URL', type: 'url' },
                ].map(({ id, label, ...rest }) => (
                  <div key={id}>
                    <label className="label" htmlFor={`form-${id}`}>{label}</label>
                    <input id={`form-${id}`} {...rest} value={form[id] || ''} onChange={e => setForm(f => ({ ...f, [id]: e.target.value }))} className="input" />
                  </div>
                ))}
                <div>
                  <label className="label" htmlFor="form-category">Category</label>
                  <select id="form-category" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="input">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="form-description">Description</label>
                  <textarea id="form-description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input" rows={3} required />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} className="accent-primary-600 w-4 h-4" />
                  <span className="text-sm font-medium">Featured product</span>
                </label>
                {form.imageUrl && (
                  <img src={form.imageUrl} alt="Preview" className="w-full h-32 object-cover rounded-xl" onError={e => e.target.style.display='none'} />
                )}
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setModal(null)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary flex-1" id="save-product-btn">
                    {saving ? 'Saving…' : 'Save Product'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
