'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Cart } from '../lib/types';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: Cart | null;
  cartCount: number;
  cartTotal: number;
  loading: boolean;
  addToCart: (productId: number, quantity: number) => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const cartCount = cart?.cartItems?.reduce((acc, item) => acc + item.quantity, 0) || 0;
  const cartTotal = cart?.cartItems?.reduce((acc, item) => acc + (item.product?.price || 0) * item.quantity, 0) || 0;

  const refreshCart = async () => {
    if (!user) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      const res = await api.getCart();
      if (res.success) {
        setCart(res.data);
      }
    } catch (err) {
      console.error("Error fetching cart:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshCart();
  }, [user]);

  const addToCart = async (productId: number, quantity: number) => {
    if (!user) throw new Error("Please log in to add items to cart.");
    setLoading(true);
    try {
      const res = await api.addToCart(productId, quantity);
      if (res.success) {
        // The API returns the cart data
        setCart(res.data);
      }
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId: number, quantity: number) => {
    if (!user) return;
    if (quantity <= 0) {
      await removeFromCart(productId);
      return;
    }
    setLoading(true);
    try {
      const res = await api.updateCartItem(productId, quantity);
      if (res.success) {
        setCart(res.data);
      }
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId: number) => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await api.removeFromCart(productId);
      if (res.success) {
        setCart(res.data);
      }
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await api.clearCart();
      if (res.success) {
        setCart(null);
      }
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <CartContext.Provider value={{
      cart,
      cartCount,
      cartTotal,
      loading,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      refreshCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
