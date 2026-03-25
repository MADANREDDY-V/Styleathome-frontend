import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';

import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Products } from './pages/Products';
import { Services } from './pages/Services';
import { MenProducts } from './pages/MenProducts';
import { WomenProducts } from './pages/WomenProducts';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { Wishlist } from './pages/Wishlist';
import { BookSession } from './pages/BookSession';
import { Dashboard } from './pages/Dashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminLogin } from './pages/AdminLogin';
import { WishlistProvider } from './context/WishlistContext';

import { SessionCartProvider } from './context/SessionCartContext';
import { ToastProvider } from './context/ToastContext';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <CartProvider>
          <SessionCartProvider>
            <WishlistProvider>
              <Router>
                <div className="app">
                  <Navbar />
                  <main className="app-main">
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      <Route path="/products" element={<Products />} />
                      <Route path="/men" element={<MenProducts />} />
                      <Route path="/women" element={<WomenProducts />} />
                      <Route path="/products/:id" element={<ProductDetail />} />
                      <Route path="/services" element={<Services />} />

                      <Route path="/cart" element={<Cart />} />
                      <Route path="/wishlist" element={<Wishlist />} />
                      <Route
                        path="/book"
                        element={
                          <ProtectedRoute>
                            <BookSession />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/dashboard"
                        element={
                          <ProtectedRoute>
                            <Dashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin"
                        element={
                          <ProtectedRoute>
                            <AdminDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route path="/admin/login" element={<AdminLogin />} />
                    </Routes>
                  </main>
                </div>
              </Router>
            </WishlistProvider>
          </SessionCartProvider>
        </CartProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
