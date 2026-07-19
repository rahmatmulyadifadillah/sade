/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useState, useEffect, useContext } from "react";
import axios from "axios";
import { User, CartItem, WishlistItem, Notification, UserRole } from "../types.ts";

interface AuthContextType {
  user: User | null;
  token: string | null;
  cart: (CartItem & { product: any })[];
  wishlist: (WishlistItem & { product: any })[];
  notifications: Notification[];
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (loginKey: string, password: string) => Promise<any>;
  register: (form: any) => Promise<any>;
  logout: () => void;
  updateProfile: (profileData: any) => Promise<any>;
  fetchCart: () => Promise<void>;
  fetchWishlist: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  addToCart: (productId: string, quantity: number, customOptions?: any) => Promise<void>;
  updateCartQty: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  addToWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (itemId: string) => Promise<void>;
  markNotificationsRead: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cart, setCart] = useState<(CartItem & { product: any })[]>([]);
  const [wishlist, setWishlist] = useState<(WishlistItem & { product: any })[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize Axios and restore token
  useEffect(() => {
    const restoreSession = async () => {
      const storedToken = localStorage.getItem("sade_token");
      if (storedToken) {
        setToken(storedToken);
        axios.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
        try {
          const res = await axios.get("/api/auth/profile");
          setUser(res.data);
        } catch (err) {
          console.error("Token expired or invalid:", err);
          localStorage.removeItem("sade_token");
          delete axios.defaults.headers.common["Authorization"];
        }
      }
      setIsLoading(false);
    };
    restoreSession();
  }, []);

  // Sync state when user logs in or out
  useEffect(() => {
    if (user && token) {
      fetchCart();
      fetchWishlist();
      fetchNotifications();
      // Start polling for notifications every 30 seconds
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    } else {
      setCart([]);
      setWishlist([]);
      setNotifications([]);
    }
  }, [user, token]);

  const fetchCart = async () => {
    try {
      const res = await axios.get("/api/cart");
      setCart(res.data);
    } catch (err) {
      console.error("Failed to fetch cart:", err);
    }
  };

  const fetchWishlist = async () => {
    try {
      const res = await axios.get("/api/wishlist");
      setWishlist(res.data);
    } catch (err) {
      console.error("Failed to fetch wishlist:", err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await axios.get("/api/notifications");
      setNotifications(res.data);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  const login = async (loginKey: string, password: string) => {
    try {
      const res = await axios.post("/api/auth/login", { loginKey, password });
      const { token, user: loggedUser } = res.data;
      
      localStorage.setItem("sade_token", token);
      setToken(token);
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      setUser(loggedUser);
      return loggedUser;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Invalid username/email or password.");
    }
  };

  const register = async (form: any) => {
    try {
      const res = await axios.post("/api/auth/register", form);
      const { token, user: registeredUser } = res.data;

      localStorage.setItem("sade_token", token);
      setToken(token);
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      setUser(registeredUser);
      return registeredUser;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Registration failed. Please check inputs.");
    }
  };

  const logout = () => {
    localStorage.removeItem("sade_token");
    setToken(null);
    setUser(null);
    setCart([]);
    setWishlist([]);
    setNotifications([]);
    delete axios.defaults.headers.common["Authorization"];
  };

  const updateProfile = async (profileData: any) => {
    try {
      // In our mock/relational model, let's update profile on backend if we wanted, or locally
      // For simple robust updates, we can update via profile API or do standard Express route
      // Let's implement profile updating API on backend or just save local profile:
      // Wait, let's just make an API request if they update address details, etc.
      // We will define a put /api/auth/profile route in our server.ts or mock update
      const res = await axios.put("/api/auth/profile", profileData);
      setUser(res.data);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Failed to update profile.");
    }
  };

  const addToCart = async (productId: string, quantity: number, customOptions?: any) => {
    if (!user) return;
    try {
      await axios.post("/api/cart", { productId, quantity, customOptions });
      await fetchCart();
    } catch (err) {
      console.error("Failed to add to cart:", err);
    }
  };

  const updateCartQty = async (itemId: string, quantity: number) => {
    if (!user) return;
    try {
      await axios.put(`/api/cart/${itemId}`, { quantity });
      await fetchCart();
    } catch (err) {
      console.error("Failed to update cart quantity:", err);
    }
  };

  const removeFromCart = async (itemId: string) => {
    if (!user) return;
    try {
      await axios.delete(`/api/cart/${itemId}`);
      await fetchCart();
    } catch (err) {
      console.error("Failed to remove from cart:", err);
    }
  };

  const addToWishlist = async (productId: string) => {
    if (!user) return;
    try {
      await axios.post("/api/wishlist", { productId });
      await fetchWishlist();
    } catch (err) {
      console.error("Failed to add to wishlist:", err);
    }
  };

  const removeFromWishlist = async (itemId: string) => {
    if (!user) return;
    try {
      await axios.delete(`/api/wishlist/${itemId}`);
      await fetchWishlist();
    } catch (err) {
      console.error("Failed to remove from wishlist:", err);
    }
  };

  const markNotificationsRead = async () => {
    if (!user) return;
    try {
      await axios.put("/api/notifications/read-all");
      await fetchNotifications();
    } catch (err) {
      console.error("Failed to mark notifications as read:", err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        cart,
        wishlist,
        notifications,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        fetchCart,
        fetchWishlist,
        fetchNotifications,
        addToCart,
        updateCartQty,
        removeFromCart,
        addToWishlist,
        removeFromWishlist,
        markNotificationsRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
