"use client";
import React, { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { API } from "../lib/api";
import { getAuthToken } from "../lib/authHelpers";
import { useAuth } from "./AuthContext";

interface CartItem {
  product: {
    _id: string;
    name: string;
    price: number;
    images: string[];
    stock: number;
  };
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  totalPrice: number;
  cartItemCount: number;
  loadCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  checkout: (shippingAddress: any, paymentMethod: string) => Promise<any>;
  clearCartLocal: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { user } = useAuth();

  const totalPrice = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  }, [cart]);

  const cartItemCount = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.quantity, 0);
  }, [cart]);

  const loadCart = async () => {
    if (getAuthToken() && user) {
      try {
        const res = await API.get("/cart");
        setCart(res.data.cart || []);
      } catch (error) {
        console.error("Failed to load cart", error);
        setCart([]);
      }
    } else {
      const local = localStorage.getItem("rt_cart");
      setCart(local ? JSON.parse(local) : []);
    }
  };

  useEffect(() => {
    loadCart();
  }, [user]);

  const saveLocal = (items: CartItem[]) => localStorage.setItem("rt_cart", JSON.stringify(items));

  const addToCart = async (productId: string, quantity = 1) => {
    if (getAuthToken() && user) {
      const res = await API.post("/cart", { productId, quantity });
      setCart(res.data.cart);
    } else {
      alert("Please log in to add items to your cart.");
    }
  };

  const removeFromCart = async (productId: string) => {
    if (getAuthToken() && user) {
      const res = await API.delete(`/cart/${productId}`);
      setCart(res.data.cart);
    } else {
       const local = cart.filter((c) => c.product._id !== productId);
       setCart(local);
       saveLocal(local);
    }
  };

  const checkout = async (shippingAddress: any, paymentMethod: string) => {
    if (!getAuthToken() || !user) {
      throw new Error("You must be logged in to checkout.");
    }
    const res = await API.post("/orders", { shippingAddress, paymentMethod });
    if (res.data.success) {
      setCart([]);
    }
    return res.data;
  };

  const clearCartLocal = () => {
    setCart([]);
    localStorage.removeItem("rt_cart");
  };

  return (
    <CartContext.Provider value={{ cart, totalPrice, cartItemCount, loadCart, addToCart, removeFromCart, checkout, clearCartLocal }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
