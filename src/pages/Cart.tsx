import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { useSessionCart, STYLING_SESSION_FEE } from '../context/SessionCartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { Trash2, Calendar, Clock, Video, MapPin, ShoppingBag, Lock } from 'lucide-react';
import api from '../api';
import { formatINR } from '../utils/formatCurrency';

function formatSessionTime(t: string) {
  if (!t) return '';
  const parts = t.split(':');
  const h = parseInt(parts[0] || '0', 10);
  const m = parseInt(parts[1] || '0', 10);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export const Cart = () => {
  const { cart, fetchCart, removeFromCart, clearCart } = useCart();
  const {
    sessionCart,
    guestSessionItems,
    fetchSessionCart,
    removeSessionCartItem,
    removeGuestSession,
    clearSessionCart,
    clearGuestSessions,
  } = useSessionCart();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [checkingOut, setCheckingOut] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      setInitializing(false);
      return;
    }
    setInitializing(true);
    let cancelled = false;
    (async () => {
      await fetchCart();
      await fetchSessionCart();
      if (!cancelled) setInitializing(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      toast('Please log in to complete checkout');
      navigate('/login', { state: { from: '/cart' } });
      return;
    }

    setCheckingOut(true);
    try {
      await api.post('/orders/checkout');
      clearCart();
      if (sessionCart?.sessionCartItems?.length) {
        await clearSessionCart();
      }
      if (guestSessionItems.length) {
        clearGuestSessions();
      }
      toast('Order placed successfully');
      navigate('/dashboard');
    } catch (error) {
      console.error('Checkout failed', error);
      toast('Checkout failed. Please try again.');
    } finally {
      setCheckingOut(false);
    }
  };

  const safeCartItems = cart?.cartItems || [];
  const safeSessionItems = sessionCart?.sessionCartItems || [];

  const productsTotal = safeCartItems.reduce(
    (acc, item) => acc + (item.product?.price || 0) * item.quantity,
    0
  );
  const sessionsTotalFromApi = safeSessionItems.reduce(
    (acc, item) => acc + (item.serviceOffering?.price || STYLING_SESSION_FEE),
    0
  );
  const sessionsTotalGuest = guestSessionItems.length * STYLING_SESSION_FEE;
  const sessionsTotal = sessionsTotalFromApi + sessionsTotalGuest;

  const subtotal = productsTotal + sessionsTotal;
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  const isCartEmpty =
    safeCartItems.length === 0 && safeSessionItems.length === 0 && guestSessionItems.length === 0;

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading your bag…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 pb-20 pt-10 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="font-serif text-3xl font-bold text-slate-900">Your bag</h1>
            <p className="mt-2 text-slate-500">
              {safeCartItems.length} products · {safeSessionItems.length + guestSessionItems.length}{' '}
              styling sessions
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="font-medium text-pink-600 transition-all hover:text-pink-700 hover:underline"
          >
            Continue shopping
          </button>
        </div>

        {!isAuthenticated && (guestSessionItems.length > 0 || safeCartItems.length === 0) && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <Lock className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              Log in to save your product bag to your account and complete checkout. Guest styling sessions
              are stored on this device until you check out.
            </p>
          </div>
        )}

        {isCartEmpty ? (
          <div className="flex flex-col items-center rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
            <ShoppingBag size={64} className="mb-6 text-slate-200" />
            <h2 className="mb-2 text-2xl font-bold text-slate-800">Your bag is empty</h2>
            <p className="mb-8 max-w-md text-slate-500">
              Discover curated picks for men and women — add products or book a styling session.
            </p>
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="rounded-xl bg-slate-900 px-8 py-3 font-medium text-white transition-colors hover:bg-slate-800"
            >
              Start shopping
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-8 lg:flex-row">
            <div className="w-full flex-grow space-y-8 lg:w-2/3">
              {safeCartItems.length > 0 && (
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-slate-800">
                    <ShoppingBag size={20} className="text-pink-600" />
                    Products
                  </h2>
                  <div className="space-y-6">
                    {safeCartItems.map((item) => (
                      <div
                        key={item.id}
                        className="group flex gap-4 rounded-xl border border-slate-50 p-4 transition-colors hover:border-slate-100"
                      >
                        <img
                          src={
                            item.product?.imageUrl ||
                            'https://images.unsplash.com/photo-1551028719-00105b4a323af?auto=format&fit=crop&q=80'
                          }
                          alt={item.product?.name}
                          className="h-32 w-24 rounded-lg bg-slate-100 object-cover"
                        />
                        <div className="flex flex-grow flex-col justify-between">
                          <div className="flex justify-between gap-2">
                            <div>
                              <h3 className="font-bold text-slate-800">{item.product?.name}</h3>
                              <p className="text-sm text-slate-500">{item.product?.category}</p>
                            </div>
                            <p className="font-bold text-slate-900">
                              {formatINR((item.product?.price || 0) * item.quantity)}
                            </p>
                          </div>
                          <div className="flex items-end justify-between">
                            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
                              <span className="text-sm font-medium text-slate-600">Qty: {item.quantity}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              className="p-2 text-slate-400 transition-colors hover:text-red-500"
                              title="Remove item"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(safeSessionItems.length > 0 || guestSessionItems.length > 0) && (
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h2 className="mb-6 flex items-center gap-2 text-xl font-bold text-slate-800">
                    <Calendar size={20} className="text-indigo-600" />
                    Styling sessions
                  </h2>
                  <div className="space-y-6">
                    {safeSessionItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex gap-4 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4"
                      >
                        {item.relatedProduct ? (
                          <img
                            src={
                              item.relatedProduct.imageUrl ||
                              'https://images.unsplash.com/photo-1551028719-00105b4a323af?auto=format&fit=crop&q=80'
                            }
                            alt={item.relatedProduct.name}
                            className="h-32 w-24 rounded-lg bg-white object-cover"
                          />
                        ) : (
                          <div className="flex h-32 w-24 items-center justify-center rounded-lg bg-indigo-100 text-indigo-400">
                            <Calendar size={32} />
                          </div>
                        )}
                        <div className="flex flex-grow flex-col justify-between">
                          <div className="flex justify-between gap-2">
                            <div>
                              <h3 className="font-bold text-slate-800">
                                {item.serviceOffering ? item.serviceOffering.name : 'Personal styling session'}
                              </h3>
                              <p className="text-sm text-slate-500">
                                For: {item.relatedProduct?.name || 'General wardrobe'}
                              </p>
                            </div>
                            <p className="font-bold text-slate-900">
                              {item.serviceOffering?.price != null
                                ? formatINR(item.serviceOffering.price)
                                : formatINR(STYLING_SESSION_FEE)}
                            </p>
                          </div>
                          <div className="mb-4 mt-2 flex flex-wrap gap-2">
                            <span className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600">
                              <Calendar size={12} className="text-indigo-500" /> {item.sessionDate}
                            </span>
                            <span className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600">
                              <Clock size={12} className="text-indigo-500" />{' '}
                              {formatSessionTime(item.startTime)}
                            </span>
                            <span
                              className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-bold ${
                                item.sessionType === 'ONLINE'
                                  ? 'border border-blue-200 bg-blue-50 text-blue-700'
                                  : 'border border-green-200 bg-green-50 text-green-700'
                              }`}
                            >
                              {item.sessionType === 'ONLINE' ? <Video size={12} /> : <MapPin size={12} />}
                              {item.sessionType}
                            </span>
                          </div>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => removeSessionCartItem(item.id)}
                              className="p-2 text-slate-400 transition-colors hover:text-red-500"
                              title="Remove session"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {guestSessionItems.map((item) => (
                      <div
                        key={item.tempId}
                        className="flex gap-4 rounded-xl border border-dashed border-indigo-200 bg-white p-4"
                      >
                        <img
                          src={
                            item.productImage ||
                            'https://images.unsplash.com/photo-1551028719-00105b4a323af?auto=format&fit=crop&q=80'
                          }
                          alt={item.productName}
                          className="h-32 w-24 rounded-lg bg-slate-100 object-cover"
                        />
                        <div className="flex flex-grow flex-col justify-between">
                          <div className="flex justify-between gap-2">
                            <div>
                              <h3 className="font-bold text-slate-800">Styling session</h3>
                              <p className="text-sm text-slate-500">For: {item.productName}</p>
                            </div>
                            <p className="font-bold text-slate-900">{formatINR(STYLING_SESSION_FEE)}</p>
                          </div>
                          <div className="mb-4 mt-2 flex flex-wrap gap-2">
                            <span className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600">
                              <Calendar size={12} className="text-indigo-500" /> {item.sessionDate}
                            </span>
                            <span className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600">
                              <Clock size={12} className="text-indigo-500" />{' '}
                              {formatSessionTime(item.startTime)}
                            </span>
                            <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-bold text-amber-800">
                              Guest · saved on device
                            </span>
                          </div>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => removeGuestSession(item.tempId)}
                              className="p-2 text-slate-400 transition-colors hover:text-red-500"
                              title="Remove session"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="w-full rounded-2xl border border-slate-100 bg-white p-6 shadow-lg lg:sticky lg:top-8 lg:w-1/3">
              <h2 className="mb-6 text-xl font-bold text-slate-800">Order summary</h2>

              <div className="mb-6 space-y-4 text-sm text-slate-600">
                <div className="flex justify-between">
                  <span>Products ({safeCartItems.length})</span>
                  <span className="font-medium text-slate-800">{formatINR(productsTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>
                    Styling sessions ({safeSessionItems.length + guestSessionItems.length})
                  </span>
                  <span className="font-medium text-slate-800">{formatINR(sessionsTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated GST (5%)</span>
                  <span className="font-medium text-slate-800">{formatINR(tax)}</span>
                </div>
                <div className="flex justify-between text-emerald-600">
                  <span>Shipping</span>
                  <span className="font-medium">Free</span>
                </div>
              </div>

              <div className="mb-8 border-t border-slate-200 pt-4">
                <div className="flex items-end justify-between">
                  <span className="text-lg font-bold text-slate-800">Total</span>
                  <div className="text-right">
                    <span className="text-2xl font-black text-slate-900">{formatINR(total)}</span>
                    <p className="mt-1 text-xs text-slate-500">Inclusive of taxes</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={checkingOut}
                className="flex w-full items-center justify-center rounded-xl bg-pink-600 py-4 font-bold text-white shadow-md shadow-pink-600/20 transition-all hover:bg-pink-700 active:scale-[0.99] disabled:opacity-60"
              >
                {checkingOut ? 'Processing…' : 'Proceed to checkout'}
              </button>

              <p className="mt-4 text-center text-xs text-slate-400">Secure checkout · StyleAtHome</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
