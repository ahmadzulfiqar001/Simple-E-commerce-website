import { useState, useCallback, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import Navbar from './components/Navbar.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Toast from './components/Toast.jsx';
import AdminSidebar from './components/AdminSidebar.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import HomePage from './pages/HomePage.jsx';
import WishlistPage from './pages/WishlistPage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import DashboardPage from './pages/admin/DashboardPage.jsx';
import AdminProductsPage from './pages/admin/ProductsPage.jsx';
import AdminOrdersPage from './pages/admin/OrdersPage.jsx';

function ProtectedRoute({ children, adminRequired = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminRequired && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      <AdminSidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route index element={<DashboardPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
        </Routes>
      </main>
    </div>
  );
}

function MainLayout() {
  const [cartOpen, setCartOpen] = useState(false);
  const [search, setSearch] = useState('');
  const location = useLocation();

  // Close cart on route change
  useEffect(() => { setCartOpen(false); }, [location.pathname]);

  const handleSearch = useCallback((val) => setSearch(val), []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <Navbar onCartOpen={() => setCartOpen(true)} searchValue={search} onSearchChange={handleSearch} />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage searchValue={search} onSearchChange={handleSearch} />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  const { user } = useAuth();

  return (
    <CartProvider>
      <Toast />
      <BrowserRouter>
        <Routes>
          <Route
            path="/admin/*"
            element={<ProtectedRoute adminRequired><AdminLayout /></ProtectedRoute>}
          />
          <Route path="/*" element={<MainLayout />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}
