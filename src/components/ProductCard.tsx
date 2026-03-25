import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Calendar, Eye, Star } from 'lucide-react';
import type { Product } from '../types';
import { BookingModal } from './BookingModal';
import { QuickViewModal } from './QuickViewModal';
import { formatINR, discountPercent } from '../utils/formatCurrency';

interface ProductCardProps {
  product: Product;
}

function StarRow({ rating }: { rating: number }) {
  const full = Math.round(Math.min(5, Math.max(0, rating)));
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rating ${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={14}
          className={i < full ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}
        />
      ))}
    </div>
  );
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { wishlistItems, toggleWishlist } = useWishlist();
  const { toast } = useToast();
  const isWished = wishlistItems.includes(product.id);

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const mrp = product.mrp ?? Math.round(Number(product.price) * 1.4);
  const pctOff = discountPercent(mrp, Number(product.price));
  const reviewCount = product.reviewCount ?? ((product.id * 13) % 500) + 48;
  const typeLabel = product.subCategory || product.type || product.category;
  const rating = product.rating ?? 4.5;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await addToCart(product.id, 1);
      toast('Added to bag');
    } catch {
      toast('Please log in to add items to your bag');
    }
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const openBookSession = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsBookingModalOpen(true);
  };

  const openQuickView = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsQuickViewOpen(true);
  };

  return (
    <>
      <div
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10"
        role="button"
        tabIndex={0}
        onClick={() => navigate(`/products/${product.id}`)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigate(`/products/${product.id}`);
          }
        }}
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100">
          <img
            src={
              product.imageUrl ||
              'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=800&auto=format&fit=crop'
            }
            alt={product.name}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
          />

          {/* Badges */}
          <div className="absolute left-3 top-3 flex max-w-[70%] flex-col gap-1.5">
            {product.badge === 'new' && (
              <span className="rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-900 shadow-sm backdrop-blur-sm">
                New
              </span>
            )}
            {product.badge === 'trending' && (
              <span className="rounded-md bg-gradient-to-r from-rose-600 to-pink-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                Trending
              </span>
            )}
            {pctOff > 0 && (
              <span className="w-fit rounded-md bg-emerald-600/95 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                {pctOff}% OFF
              </span>
            )}
          </div>

          {/* Wishlist + quick view (desktop) */}
          <div className="absolute right-3 top-3 flex flex-col gap-2 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
            <button
              type="button"
              onClick={handleToggleWishlist}
              className={`rounded-full p-2.5 shadow-md backdrop-blur transition-transform hover:scale-105 ${
                isWished
                  ? 'bg-white text-rose-500'
                  : 'bg-white/90 text-slate-600 hover:text-rose-500'
              }`}
              aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart size={20} fill={isWished ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={openQuickView}
              className="hidden rounded-full bg-white/90 p-2.5 text-slate-600 shadow-md backdrop-blur transition-transform hover:scale-105 hover:text-indigo-600 md:block"
              aria-label="Quick view"
            >
              <Eye size={20} />
            </button>
          </div>

          {/* Quick view on image hover (desktop) */}
          <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block" />
          <div className="absolute inset-x-0 bottom-0 hidden p-4 md:block">
            <button
              type="button"
              onClick={openQuickView}
              className="pointer-events-none w-full translate-y-3 rounded-xl bg-white py-2.5 text-center text-sm font-semibold text-slate-900 opacity-0 shadow-lg transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100"
            >
              Quick view
            </button>
          </div>

          {/* Rating strip */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-lg bg-white/95 px-2 py-1 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur-sm">
            <span>{rating.toFixed(1)}</span>
            <StarRow rating={rating} />
            <span className="text-slate-400">|</span>
            <span className="font-medium text-slate-500">{reviewCount}</span>
          </div>
        </div>

        <div className="flex flex-grow flex-col p-4">
          <h3 className="mb-1 line-clamp-2 min-h-[2.5rem] text-base font-semibold leading-snug text-slate-900">
            {product.name}
          </h3>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">{typeLabel}</p>

          <div className="mb-4 flex flex-wrap items-baseline gap-2 border-b border-slate-100 pb-4">
            <span className="text-lg font-bold text-slate-900">{formatINR(Number(product.price))}</span>
            {mrp > Number(product.price) && (
              <>
                <span className="text-sm text-slate-400 line-through">{formatINR(mrp)}</span>
                {pctOff > 0 && <span className="text-xs font-bold text-emerald-600">({pctOff}% off)</span>}
              </>
            )}
          </div>

          <div className="mt-auto flex gap-2">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              <ShoppingBag size={16} aria-hidden />
              <span className="hidden sm:inline">Cart</span>
            </button>
            <button
              type="button"
              onClick={openBookSession}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-pink-200 bg-pink-50 py-2.5 text-sm font-semibold text-pink-800 transition-colors hover:bg-pink-100"
            >
              <Calendar size={16} aria-hidden />
              <span className="hidden sm:inline">Session</span>
            </button>
          </div>
        </div>
      </div>

      <BookingModal isOpen={isBookingModalOpen} onClose={() => setIsBookingModalOpen(false)} product={product} />
      <QuickViewModal
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
        product={product}
        onBookSession={() => setIsBookingModalOpen(true)}
      />
    </>
  );
};
