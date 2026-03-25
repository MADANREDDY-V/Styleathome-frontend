import React from 'react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { X, ShoppingBag, Calendar, Star } from 'lucide-react';
import type { Product } from '../types';
import { formatINR, discountPercent } from '../utils/formatCurrency';

interface QuickViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  onBookSession: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  isOpen,
  onClose,
  product,
  onBookSession,
}) => {
  const { addToCart } = useCart();
  const { toast } = useToast();

  if (!isOpen) return null;

  const mrp = product.mrp ?? Math.round(Number(product.price) * 1.4);
  const pctOff = discountPercent(mrp, Number(product.price));
  const typeLabel = product.subCategory || product.type || product.category;
  const r = product.rating ?? 4.5;
  const fullStars = Math.round(Math.min(5, Math.max(0, r)));

  const handleAddToCart = async () => {
    try {
      await addToCart(product.id, 1);
      toast('Added to bag');
      onClose();
    } catch {
      toast('Please log in to add items to your bag');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm md:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-fade-in-up md:flex-row">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-slate-600 shadow-sm backdrop-blur transition-colors hover:bg-white"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <div className="relative h-64 flex-shrink-0 bg-slate-100 md:h-auto md:w-1/2">
          <img
            src={
              product.imageUrl ||
              'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=800&auto=format&fit=crop'
            }
            className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-105"
            alt={product.name}
          />
        </div>

        <div className="flex flex-col overflow-y-auto p-6 md:w-1/2 md:p-10">
          <div className="mb-2">
            <span className="rounded-full bg-pink-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-pink-800">
              {typeLabel}
            </span>
          </div>

          <h2 className="mb-2 text-2xl font-bold text-slate-900 md:text-3xl">{product.name}</h2>

          <div className="mb-6 flex items-center gap-2">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={18}
                  className={i < fullStars ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}
                />
              ))}
            </div>
            <span className="text-sm text-slate-500">{r.toFixed(1)} · Quick view</span>
          </div>

          <div className="mb-6 flex flex-wrap items-end gap-2">
            <span className="text-3xl font-bold text-slate-900">{formatINR(Number(product.price))}</span>
            {mrp > Number(product.price) && (
              <>
                <span className="mb-1 text-lg text-slate-400 line-through">{formatINR(mrp)}</span>
                {pctOff > 0 && <span className="mb-1 font-semibold text-emerald-600">({pctOff}% off)</span>}
              </>
            )}
          </div>

          <p className="mb-8 flex-grow leading-relaxed text-slate-600">
            {product.description ||
              'Premium quality designed for comfort and style — a versatile addition to your wardrobe.'}
          </p>

          <div className="mt-auto space-y-3">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-pink-600 px-6 py-4 font-semibold text-white shadow-md shadow-pink-600/25 transition-colors hover:bg-pink-700 active:scale-[0.99]"
            >
              <ShoppingBag size={20} />
              Add to cart
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookSession();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-6 py-4 font-semibold text-slate-800 transition-colors hover:border-slate-900 active:scale-[0.99]"
            >
              <Calendar size={20} />
              Book styling session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
