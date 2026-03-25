import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api';
import { useAuth } from './AuthContext';
import type { ServiceOffering, Product } from '../types';

export interface SessionCartItem {
  id: number;
  serviceOffering?: ServiceOffering;
  relatedProduct?: Product;
  sessionDate: string;
  startTime: string;
  sessionType: 'ONLINE' | 'OFFLINE';
}

export interface SessionCart {
  id: number;
  sessionCartItems: SessionCartItem[];
}

/** Local styling session when user is not logged in (stored in localStorage). */
export interface GuestSessionBooking {
  tempId: string;
  productId: number;
  productName: string;
  productImage: string;
  sessionDate: string;
  startTime: string;
  sessionType: 'ONLINE' | 'OFFLINE';
}

const GUEST_SESSION_KEY = 'styleathome_guest_sessions';

interface SessionCartContextType {
  sessionCart: SessionCart | null;
  guestSessionItems: GuestSessionBooking[];
  fetchSessionCart: () => Promise<void>;
  addToSessionCart: (
    serviceId: number | undefined,
    productId: number | undefined,
    date: string,
    time: string,
    type: 'ONLINE' | 'OFFLINE'
  ) => Promise<void>;
  addGuestSession: (payload: Omit<GuestSessionBooking, 'tempId'>) => void;
  removeGuestSession: (tempId: string) => void;
  removeSessionCartItem: (itemId: number) => Promise<void>;
  clearSessionCart: () => Promise<void>;
  clearGuestSessions: () => void;
  sessionItemCount: number;
}

const SessionCartContext = createContext<SessionCartContextType | undefined>(undefined);

function loadGuestSessions(): GuestSessionBooking[] {
  try {
    const raw = localStorage.getItem(GUEST_SESSION_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as GuestSessionBooking[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const SessionCartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessionCart, setSessionCart] = useState<SessionCart | null>(null);
  const [guestSessionItems, setGuestSessionItems] = useState<GuestSessionBooking[]>(loadGuestSessions);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(guestSessionItems));
  }, [guestSessionItems]);

  const fetchSessionCart = async () => {
    try {
      const response = await api.get('/session-cart');
      setSessionCart(response.data);
    } catch (error) {
      console.error('Failed to fetch session cart', error);
      setSessionCart(null);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchSessionCart();
    } else {
      setSessionCart(null);
    }
  }, [isAuthenticated]);

  const addToSessionCart = async (
    serviceId: number | undefined,
    productId: number | undefined,
    date: string,
    time: string,
    type: 'ONLINE' | 'OFFLINE'
  ) => {
    if (!isAuthenticated) return;
    try {
      const requestPayload = {
        serviceOfferingId: serviceId,
        relatedProductId: productId,
        sessionDate: date,
        startTime: time,
        sessionType: type,
      };
      const response = await api.post('/session-cart/add', requestPayload);
      setSessionCart(response.data);
    } catch (error) {
      console.error('Failed to add to session cart', error);
      throw error;
    }
  };

  const addGuestSession = useCallback((payload: Omit<GuestSessionBooking, 'tempId'>) => {
    const tempId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setGuestSessionItems((prev) => [...prev, { ...payload, tempId }]);
  }, []);

  const removeGuestSession = useCallback((tempId: string) => {
    setGuestSessionItems((prev) => prev.filter((s) => s.tempId !== tempId));
  }, []);

  const clearGuestSessions = useCallback(() => {
    setGuestSessionItems([]);
    localStorage.removeItem(GUEST_SESSION_KEY);
  }, []);

  const removeSessionCartItem = async (itemId: number) => {
    if (!isAuthenticated) return;
    try {
      const response = await api.delete(`/session-cart/item/${itemId}`);
      setSessionCart(response.data);
    } catch (error) {
      console.error('Failed to remove session cart item', error);
    }
  };

  const clearSessionCart = async () => {
    if (!isAuthenticated) return;
    try {
      const response = await api.delete('/session-cart/clear');
      setSessionCart(response.data);
    } catch (error) {
      console.error('Failed to clear session cart', error);
    }
  };

  const apiCount = sessionCart?.sessionCartItems?.length || 0;
  const sessionItemCount = apiCount + guestSessionItems.length;

  return (
    <SessionCartContext.Provider
      value={{
        sessionCart,
        guestSessionItems,
        fetchSessionCart,
        addToSessionCart,
        addGuestSession,
        removeGuestSession,
        removeSessionCartItem,
        clearSessionCart,
        clearGuestSessions,
        sessionItemCount,
      }}
    >
      {children}
    </SessionCartContext.Provider>
  );
};

export const useSessionCart = () => {
  const context = useContext(SessionCartContext);
  if (context === undefined) {
    throw new Error('useSessionCart must be used within a SessionCartProvider');
  }
  return context;
};

/** Flat fee shown for styling sessions without a backend price (UI only). */
export const STYLING_SESSION_FEE = 499;
