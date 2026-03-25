import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSessionCart, STYLING_SESSION_FEE } from '../context/SessionCartContext';
import { useToast } from '../context/ToastContext';
import { X, Calendar as CalendarIcon, Sparkles } from 'lucide-react';
import type { Product } from '../types';
import { formatINR } from '../utils/formatCurrency';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
}

const TIME_SLOTS: { label: string; value: string }[] = [
  { label: '10:00 AM', value: '10:00' },
  { label: '11:00 AM', value: '11:00' },
  { label: '12:00 PM', value: '12:00' },
  { label: '02:00 PM', value: '14:00' },
  { label: '04:00 PM', value: '16:00' },
  { label: '05:00 PM', value: '17:00' },
  { label: '06:00 PM', value: '18:00' },
];

export const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, product }) => {
  const { isAuthenticated } = useAuth();
  const { addToSessionCart, addGuestSession } = useSessionCart();
  const { toast } = useToast();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [type, setType] = useState<'ONLINE' | 'OFFLINE'>('OFFLINE');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time) {
      toast('Please select a date and time slot');
      return;
    }

    setLoading(true);
    try {
      if (!isAuthenticated) {
        const startTime = time.length === 5 ? `${time}:00` : time;
        addGuestSession({
          productId: product.id,
          productName: product.name,
          productImage: product.imageUrl,
          sessionDate: date,
          startTime,
          sessionType: type,
        });
        toast(`Styling session added — ${formatINR(STYLING_SESSION_FEE)} (pay at checkout)`);
        onClose();
        setDate('');
        setTime('');
        return;
      }

      const startTime = time.length === 5 ? `${time}:00` : time;
      await addToSessionCart(undefined, product.id, date, startTime, type);
      toast(`Session booked for ${product.name}`);
      onClose();
      setDate('');
      setTime('');
    } catch {
      toast('Could not save session. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative animate-fade-in-up max-h-[90vh] flex flex-col">
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-5 flex justify-between items-start shrink-0">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-pink-300 mb-1 flex items-center gap-1">
              <Sparkles size={12} /> StyleAtHome
            </p>
            <h2 id="booking-modal-title" className="text-xl font-bold text-white">
              Book Styling Session
            </h2>
            <p className="text-sm text-slate-300 mt-1 line-clamp-2">Try &ldquo;{product.name}&rdquo; with a stylist</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <CalendarIcon size={16} className="text-pink-600" /> Date
            </label>
            <input
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500 transition-all text-slate-800"
              required
            />
          </div>

          <div className="space-y-2">
            <span className="text-sm font-semibold text-slate-700">Time slot</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot.value}
                  type="button"
                  onClick={() => setTime(slot.value)}
                  className={`rounded-xl border py-2.5 px-2 text-sm font-medium transition-all ${
                    time === slot.value
                      ? 'border-pink-500 bg-pink-50 text-pink-800 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {slot.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-sm font-semibold text-slate-700">Session type</span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setType('OFFLINE')}
                className={`flex-1 py-3 px-4 rounded-xl border font-medium transition-all ${
                  type === 'OFFLINE'
                    ? 'bg-pink-50 border-pink-300 text-pink-800 shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                In-person
              </button>
              <button
                type="button"
                onClick={() => setType('ONLINE')}
                className={`flex-1 py-3 px-4 rounded-xl border font-medium transition-all ${
                  type === 'ONLINE'
                    ? 'bg-pink-50 border-pink-300 text-pink-800 shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Video call
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl px-4 py-3.5 transition-all shadow-lg shadow-slate-900/15 active:scale-[0.99] flex justify-center items-center gap-2 disabled:opacity-60"
          >
            {loading ? 'Confirming…' : 'Confirm session'}
          </button>
        </form>
      </div>
    </div>
  );
};
