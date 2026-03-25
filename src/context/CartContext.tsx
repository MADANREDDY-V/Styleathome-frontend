import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from './AuthContext';

interface CartItem {
  id: number;
  product: any;
  quantity: number;
}

interface Cart {
  id: number;
  cartItems: CartItem[];
}

interface CartContextType {
  cart: Cart | null;
  fetchCart: () => void;
  addToCart: (productId: number, quantity: number) => Promise<void>;
  removeFromCart: (itemId: number) => Promise<void>;
  clearCart: () => void;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const { isAuthenticated } = useAuth();

  const fetchCart = async () => {
    if (!isAuthenticated) return;
    try {
      const response = await api.get('/cart');
      setCart(response.data);
    } catch (error) {
      console.error("Failed to fetch cart", error);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      setCart(null);
    }
  }, [isAuthenticated]);

  const addToCart = async (productId: number, quantity: number) => {
    if (!isAuthenticated) throw new Error("Must be logged in");
    try {
      const response = await api.post('/cart/add', { productId, quantity });
      setCart(response.data);
    } catch (error) {
      console.error("Failed to add to cart", error);
      throw error;
    }
  };

  const removeFromCart = async (itemId: number) => {
    try {
      const response = await api.delete(`/cart/remove/${itemId}`);
      setCart(response.data);
    } catch (error) {
      console.error("Failed to remove from cart", error);
    }
  };

  const clearCart = () => setCart({ id: 0, cartItems: [] });

  const itemCount = cart?.cartItems?.reduce((total, item) => total + item.quantity, 0) || 0;

  return (
    <CartContext.Provider value={{ cart, fetchCart, addToCart, removeFromCart, clearCart, itemCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
