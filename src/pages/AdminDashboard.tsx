import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import type { Booking, Product, User } from '../types';
import { Calendar, LayoutDashboard, ListChecks, Package, Search, Settings, Users, X } from 'lucide-react';

type AdminSection = 'dashboard' | 'products' | 'orders' | 'users' | 'bookings';

type ProductForm = {
  name: string;
  category: string;
  type: string;
  price: number | '';
  imageUrl: string;
  description: string;
};

const emptyProductForm: ProductForm = {
  name: '',
  category: 'Men',
  type: '',
  price: '',
  imageUrl: '',
  description: '',
};

const adminNav: { id: AdminSection; label: string; icon: ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { id: 'products', label: 'Products', icon: <Package size={18} /> },
  { id: 'orders', label: 'Orders', icon: <ListChecks size={18} /> },
  { id: 'users', label: 'Users', icon: <Users size={18} /> },
  { id: 'bookings', label: 'Session bookings', icon: <Calendar size={18} /> },
];

function formatINR(amount: number) {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [section, setSection] = useState<AdminSection>('dashboard');

  // Dashboard stats
  const [statsLoading, setStatsLoading] = useState(true);
  const [stats, setStats] = useState<{ totalUsers: number; totalOrders: number; totalRevenue: number; totalBookings: number } | null>(null);

  // Products
  const [productsLoading, setProductsLoading] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [productsTotal, setProductsTotal] = useState(0);
  const [productsPage, setProductsPage] = useState(0);
  const [productsSize] = useState(10);
  const [productsQuery, setProductsQuery] = useState('');
  const [productsCategory, setProductsCategory] = useState('');
  const [productsType, setProductsType] = useState('');

  // Orders
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);

  // Users
  const [usersLoading, setUsersLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);

  // Bookings
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingFilter, setBookingFilter] = useState<'PENDING' | 'CONFIRMED' | 'CANCELLED' | ''>('');

  // Product form modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [productForm, setProductForm] = useState<ProductForm>(emptyProductForm);
  const [productSaving, setProductSaving] = useState(false);

  const sectionsAllowed = useMemo(() => {
    return user?.role === 'ADMIN';
  }, [user?.role]);

  useEffect(() => {
    if (!sectionsAllowed) return;

    const loadStats = async () => {
      try {
        setStatsLoading(true);
        const res = await api.get('/admin/stats');
        setStats(res.data);
      } finally {
        setStatsLoading(false);
      }
    };
    loadStats();
  }, [sectionsAllowed]);

  const loadProducts = async (pageOverride?: number) => {
    try {
      setProductsLoading(true);
      const page = pageOverride ?? productsPage;
      const res = await api.get('/admin/products', {
        params: {
          page,
          size: productsSize,
          q: productsQuery || undefined,
          category: productsCategory || undefined,
          type: productsType || undefined,
        },
      });
      setProducts(res.data.content || []);
      setProductsTotal(res.data.totalElements || 0);
      setProductsPage(page);
    } finally {
      setProductsLoading(false);
    }
  };

  const loadOrders = async () => {
    try {
      setOrdersLoading(true);
      const res = await api.get('/admin/orders');
      setOrders(res.data || []);
    } finally {
      setOrdersLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      setUsersLoading(true);
      const res = await api.get('/admin/users');
      setUsers(res.data || []);
    } finally {
      setUsersLoading(false);
    }
  };

  const loadBookings = async () => {
    try {
      setBookingsLoading(true);
      const res = await api.get('/admin/bookings', bookingFilter ? { params: { status: bookingFilter } } : undefined);
      setBookings(res.data || []);
    } finally {
      setBookingsLoading(false);
    }
  };

  useEffect(() => {
    if (!sectionsAllowed) return;
    if (section === 'products') loadProducts(0);
    if (section === 'orders') loadOrders();
    if (section === 'users') loadUsers();
    if (section === 'bookings') loadBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, bookingFilter]);

  const openCreateProduct = () => {
    setEditingProductId(null);
    setProductForm(emptyProductForm);
    setProductModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProductForm({
      name: p.name || '',
      category: p.category || 'Men',
      type: (p as any).type || (p as any).subCategory || '',
      price: p.price ?? '',
      imageUrl: p.imageUrl || '',
      description: p.description || '',
    });
    setProductModalOpen(true);
  };

  const saveProduct = async () => {
    if (!productForm.name.trim()) return alert('Product name is required');
    if (!productForm.category.trim()) return alert('Category is required');
    if (!productForm.type.trim()) return alert('Type is required (shirt/jeans/etc.)');
    if (!productForm.imageUrl.trim()) return alert('Image URL is required');
    if (!productForm.description.trim()) return alert('Description is required');
    if (productForm.price === '' || Number(productForm.price) <= 0) return alert('Valid price is required');

    try {
      setProductSaving(true);
      const payload = {
        name: productForm.name,
        category: productForm.category,
        type: productForm.type,
        price: Number(productForm.price),
        imageUrl: productForm.imageUrl,
        description: productForm.description,
      };

      if (editingProductId != null) {
        await api.put(`/admin/products/${editingProductId}`, payload);
      } else {
        await api.post('/admin/products', payload);
      }

      setProductModalOpen(false);
      loadProducts(0);
    } catch (e: any) {
      console.error(e);
      alert(e?.response?.data?.message || 'Failed to save product');
    } finally {
      setProductSaving(false);
    }
  };

  const deleteProduct = async (productId: number) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/admin/products/${productId}`);
      loadProducts(0);
    } catch (e: any) {
      console.error(e);
      alert(e?.response?.data?.message || 'Failed to delete product');
    }
  };

  const updateOrderStatus = async (orderId: number, status: string) => {
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status });
      loadOrders();
    } catch (e: any) {
      console.error(e);
      alert(e?.response?.data?.message || 'Failed to update order status');
    }
  };

  const approveBooking = async (bookingId: number) => {
    await api.post(`/admin/bookings/${bookingId}/approve`);
    loadBookings();
  };
  const rejectBooking = async (bookingId: number) => {
    await api.post(`/admin/bookings/${bookingId}/reject`);
    loadBookings();
  };

  if (user?.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-72 shrink-0 border-r border-slate-200 bg-white">
          <div className="px-5 py-6">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-xl bg-pink-600" />
              <div>
                <p className="text-sm font-semibold text-slate-900">StyleAtHome</p>
                <p className="text-xs font-medium text-slate-500">Admin Panel</p>
              </div>
            </div>
          </div>
          <nav className="px-3 pb-6">
            {adminNav.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors ${
                    active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
          <div className="px-5 pb-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">Tip</p>
              <p className="mt-1">Use the Products screen to add/edit inventory and the Session bookings screen for approvals.</p>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1">
          <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
            <div className="flex items-center justify-between gap-3 px-6 py-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">Welcome, {user?.name || 'Admin'}</p>
                <p className="text-xs text-slate-500">Manage your catalog, orders, and bookings</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative hidden md:block">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    className="w-72 rounded-xl border border-slate-200 bg-white px-9 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-200"
                    placeholder="Search (coming soon)..."
                    disabled
                  />
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                  <Settings size={16} className="text-slate-400" />
                  <span>Admin</span>
                </div>
              </div>
            </div>
          </header>

          <div className="px-6 py-6">
            {section === 'dashboard' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                    <p className="mt-1 text-sm text-slate-500">Overview of platform activity</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
                    Backend connected via JWT
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                  <StatCard title="Total users" value={statsLoading ? '...' : stats?.totalUsers ?? 0} />
                  <StatCard title="Total orders" value={statsLoading ? '...' : stats?.totalOrders ?? 0} />
                  <StatCard title="Revenue" value={statsLoading ? '...' : formatINR(stats?.totalRevenue ?? 0)} />
                  <StatCard title="Session bookings" value={statsLoading ? '...' : stats?.totalBookings ?? 0} />
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h2 className="text-lg font-bold text-slate-900">Quick insights</h2>
                  <p className="mt-1 text-sm text-slate-600">Add product types and approve pending sessions to keep the catalog accurate.</p>
                  <div className="mt-4 flex gap-3">
                    <InsightPill label="Products" value={`${products.length} loaded`} />
                    <InsightPill label="Orders" value={`${orders.length} loaded`} />
                    <InsightPill label="Bookings" value={`${bookings.length} loaded`} />
                  </div>
                </div>
              </div>
            )}

            {section === 'products' && (
              <div className="space-y-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900">Products Management</h1>
                    <p className="mt-1 text-sm text-slate-500">Create, edit, delete, and search your fashion catalog</p>
                  </div>
                  <button
                    type="button"
                    onClick={openCreateProduct}
                    className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
                  >
                    Add product
                  </button>
                </div>

                {/* Filters */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                    <label className="text-sm font-semibold text-slate-700">
                      Search
                      <input
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-200"
                        value={productsQuery}
                        onChange={(e) => setProductsQuery(e.target.value)}
                        placeholder="name or description"
                      />
                    </label>
                    <label className="text-sm font-semibold text-slate-700">
                      Category
                      <select
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-200"
                        value={productsCategory}
                        onChange={(e) => setProductsCategory(e.target.value)}
                      >
                        <option value="">All</option>
                        <option value="Men">Men</option>
                        <option value="Women">Women</option>
                        <option value="Kids">Kids</option>
                      </select>
                    </label>
                    <label className="text-sm font-semibold text-slate-700">
                      Type
                      <input
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-200"
                        value={productsType}
                        onChange={(e) => setProductsType(e.target.value)}
                        placeholder="shirt, jeans, saree..."
                      />
                    </label>
                    <div className="flex items-end gap-2">
                      <button
                        type="button"
                        onClick={() => loadProducts(0)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </div>

                {/* Table */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-700">Total: {productsTotal}</p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 disabled:opacity-50"
                        disabled={productsPage === 0}
                        onClick={() => loadProducts(productsPage - 1)}
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 disabled:opacity-50"
                        disabled={(productsPage + 1) * productsSize >= productsTotal}
                        onClick={() => loadProducts(productsPage + 1)}
                      >
                        Next
                      </button>
                    </div>
                  </div>

                  <div className="overflow-auto">
                    <table className="w-full min-w-[900px] border-separate border-spacing-0">
                      <thead>
                        <tr className="bg-slate-50 text-left text-xs font-bold text-slate-600">
                          <th className="px-3 py-3">ID</th>
                          <th className="px-3 py-3">Image</th>
                          <th className="px-3 py-3">Name</th>
                          <th className="px-3 py-3">Category</th>
                          <th className="px-3 py-3">Type</th>
                          <th className="px-3 py-3">Price</th>
                          <th className="px-3 py-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {productsLoading ? (
                          <tr>
                            <td colSpan={7} className="px-3 py-6 text-center text-sm text-slate-500">
                              Loading...
                            </td>
                          </tr>
                        ) : products.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="px-3 py-6 text-center text-sm text-slate-500">
                              No products found
                            </td>
                          </tr>
                        ) : (
                          products.map((p) => (
                            <tr key={p.id} className="border-t border-slate-100 text-sm text-slate-700">
                              <td className="px-3 py-3">{p.id}</td>
                              <td className="px-3 py-3">
                                <img src={p.imageUrl} alt={p.name} className="h-12 w-12 rounded-lg object-cover" />
                              </td>
                              <td className="px-3 py-3 font-semibold text-slate-900">{p.name}</td>
                              <td className="px-3 py-3">{p.category}</td>
                              <td className="px-3 py-3">{p.type || '-'}</td>
                              <td className="px-3 py-3 font-semibold text-slate-900">{formatINR(p.price || 0)}</td>
                              <td className="px-3 py-3">
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openEditProduct(p)}
                                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteProduct(p.id)}
                                    className="rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {section === 'orders' && (
              <div className="space-y-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900">Orders Management</h1>
                    <p className="mt-1 text-sm text-slate-500">Update order status for your customers</p>
                  </div>
                  <button type="button" onClick={loadOrders} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">
                    Refresh
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="overflow-auto">
                    <table className="w-full min-w-[900px] border-separate border-spacing-0">
                      <thead>
                        <tr className="bg-slate-50 text-left text-xs font-bold text-slate-600">
                          <th className="px-3 py-3">Order ID</th>
                          <th className="px-3 py-3">User</th>
                          <th className="px-3 py-3">Items</th>
                          <th className="px-3 py-3">Total</th>
                          <th className="px-3 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ordersLoading ? (
                          <tr>
                            <td colSpan={5} className="px-3 py-6 text-center text-sm text-slate-500">
                              Loading...
                            </td>
                          </tr>
                        ) : (
                          orders.map((o) => (
                            <tr key={o.id} className="border-t border-slate-100 text-sm text-slate-700">
                              <td className="px-3 py-3 font-semibold text-slate-900">{o.id}</td>
                              <td className="px-3 py-3">
                                <div className="font-semibold text-slate-900">{o.user?.name}</div>
                                <div className="text-xs text-slate-500">{o.user?.email}</div>
                              </td>
                              <td className="px-3 py-3">
                                {(o.orderItems || []).length}
                              </td>
                              <td className="px-3 py-3 font-semibold text-slate-900">{formatINR(o.totalAmount || 0)}</td>
                              <td className="px-3 py-3">
                                <div className="flex items-center gap-2">
                                  <select
                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold outline-none focus:ring-2 focus:ring-pink-200"
                                    value={o.status}
                                    onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                                  >
                                    <option value="PENDING">PENDING</option>
                                    <option value="SHIPPED">SHIPPED</option>
                                    <option value="DELIVERED">DELIVERED</option>
                                    <option value="CANCELLED">CANCELLED</option>
                                  </select>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {section === 'users' && (
              <div className="space-y-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900">Users Management</h1>
                    <p className="mt-1 text-sm text-slate-500">View platform users (email/name/role)</p>
                  </div>
                  <button type="button" onClick={loadUsers} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">
                    Refresh
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  {usersLoading ? (
                    <div className="py-10 text-center text-sm text-slate-500">Loading...</div>
                  ) : (
                    <div className="overflow-auto">
                      <table className="w-full min-w-[700px] border-separate border-spacing-0">
                        <thead>
                          <tr className="bg-slate-50 text-left text-xs font-bold text-slate-600">
                            <th className="px-3 py-3">ID</th>
                            <th className="px-3 py-3">Name</th>
                            <th className="px-3 py-3">Email</th>
                            <th className="px-3 py-3">Role</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((u) => (
                            <tr key={u.id} className="border-t border-slate-100 text-sm text-slate-700">
                              <td className="px-3 py-3 font-semibold text-slate-900">{u.id}</td>
                              <td className="px-3 py-3">{u.name}</td>
                              <td className="px-3 py-3">{u.email}</td>
                              <td className="px-3 py-3 font-semibold">{u.role}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {section === 'bookings' && (
              <div className="space-y-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900">Session Bookings</h1>
                    <p className="mt-1 text-sm text-slate-500">Approve or reject pending session bookings</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <select
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-pink-200"
                      value={bookingFilter}
                      onChange={(e) => setBookingFilter(e.target.value as any)}
                    >
                      <option value="">All statuses</option>
                      <option value="PENDING">PENDING</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                    <button type="button" onClick={loadBookings} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">
                      Refresh
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  {bookingsLoading ? (
                    <div className="py-10 text-center text-sm text-slate-500">Loading...</div>
                  ) : (
                    <div className="overflow-auto">
                      <table className="w-full min-w-[1050px] border-separate border-spacing-0">
                        <thead>
                          <tr className="bg-slate-50 text-left text-xs font-bold text-slate-600">
                            <th className="px-3 py-3">Booking ID</th>
                            <th className="px-3 py-3">User</th>
                            <th className="px-3 py-3">Session</th>
                            <th className="px-3 py-3">Date</th>
                            <th className="px-3 py-3">Time</th>
                            <th className="px-3 py-3">Type</th>
                            <th className="px-3 py-3">Status</th>
                            <th className="px-3 py-3">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bookings.map((b: any) => (
                            <tr key={b.id} className="border-t border-slate-100 text-sm text-slate-700">
                              <td className="px-3 py-3 font-semibold text-slate-900">{b.id}</td>
                              <td className="px-3 py-3">
                                <div className="font-semibold text-slate-900">{b.user?.name}</div>
                                <div className="text-xs text-slate-500">{b.user?.email}</div>
                              </td>
                              <td className="px-3 py-3">
                                <div className="font-semibold text-slate-900">{b.relatedProduct?.name || b.serviceOffering?.name || '—'}</div>
                                <div className="text-xs text-slate-500">
                                  {b.relatedProduct ? 'Product' : 'Service'}
                                </div>
                              </td>
                              <td className="px-3 py-3">{b.sessionDate}</td>
                              <td className="px-3 py-3">{b.startTime}</td>
                              <td className="px-3 py-3 font-semibold">{b.sessionType}</td>
                              <td className="px-3 py-3 font-semibold">{b.status}</td>
                              <td className="px-3 py-3">
                                {b.status === 'PENDING' ? (
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => approveBooking(b.id)}
                                      className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => rejectBooking(b.id)}
                                      className="rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-xs text-slate-500">No actions</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  {editingProductId != null ? 'Edit product' : 'Add new product'}
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {editingProductId != null ? `Product #${editingProductId}` : 'Create product'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-5 py-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="text-sm font-semibold text-slate-700">
                  Name
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-200"
                    value={productForm.name}
                    onChange={(e) => setProductForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Category (Men/Women/Kids)
                  <select
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-200"
                    value={productForm.category}
                    onChange={(e) => setProductForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Kids">Kids</option>
                  </select>
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Type (shirt/jeans/saree)
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-200"
                    value={productForm.type}
                    onChange={(e) => setProductForm((p) => ({ ...p, type: e.target.value }))}
                  />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Price
                  <input
                    type="number"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-200"
                    value={productForm.price}
                    onChange={(e) => setProductForm((p) => ({ ...p, price: e.target.value === '' ? '' : Number(e.target.value) }))}
                  />
                </label>
              </div>

              <label className="mt-3 block text-sm font-semibold text-slate-700">
                Image URL
                <input
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-200"
                  value={productForm.imageUrl}
                  onChange={(e) => setProductForm((p) => ({ ...p, imageUrl: e.target.value }))}
                />
              </label>

              <label className="mt-3 block text-sm font-semibold text-slate-700">
                Description
                <textarea
                  className="mt-1 w-full min-h-[100px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-200"
                  value={productForm.description}
                  onChange={(e) => setProductForm((p) => ({ ...p, description: e.target.value }))}
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-5 py-4">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveProduct}
                disabled={productSaving}
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {productSaving ? 'Saving...' : editingProductId != null ? 'Save changes' : 'Create product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function StatCard({ title, value }: { title: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function InsightPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
      <span className="font-semibold text-slate-800">{label}:</span> <span className="text-slate-600">{value}</span>
    </div>
  );
}
