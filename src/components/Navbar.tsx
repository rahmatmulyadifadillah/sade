/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.tsx";
import { 
  ShoppingBag, Heart, User as UserIcon, LogOut, Menu, X, 
  Bell, ChevronDown, LayoutDashboard, Settings, BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const Navbar: React.FC = () => {
  const { user, logout, cart, wishlist, notifications, markNotificationsRead } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const navLinks = [
    { name: "Beranda", path: "/" },
    { name: "Produk", path: "/shop" },
    { name: "Tentang Kami", path: "/about" },
    { name: "Galeri", path: "/gallery" },
    { name: "Artikel", path: "/blog" },
    { name: "FAQ", path: "/faq" },
    { name: "Hubungi Kami", path: "/contact" }
  ];

  const unreadNotifsCount = notifications.filter(n => !n.isRead).length;

  const handleLogout = () => {
    logout();
    navigate("/");
    setIsOpen(false);
    setShowUserDropdown(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-sade-dark/95 text-sade-cream backdrop-blur-md border-b border-sade-gold/15" id="sade-main-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex flex-col items-start" id="nav-logo-link">
            <span className="font-serif text-lg tracking-widest text-sade-gold uppercase font-bold leading-none">
              TENUN SADE
            </span>
            <span className="font-sans text-[9px] tracking-[0.25em] text-sade-beige uppercase font-light mt-1">
              Warisan Budaya Lombok
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-8" id="desktop-nav">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium tracking-wide transition-colors relative py-2 ${
                  isActive(link.path) 
                    ? "text-sade-gold" 
                    : "text-sade-cream/80 hover:text-sade-gold"
                }`}
              >
                {link.name}
                {isActive(link.path) && (
                  <motion.div 
                    layoutId="navbar-active-line"
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-sade-gold"
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Icons & Controls */}
          <div className="hidden lg:flex items-center gap-6" id="desktop-nav-controls">
            {/* Wishlist */}
            <Link to="/wishlist" className="relative p-2 text-sade-cream/90 hover:text-sade-gold transition-colors" id="nav-wishlist-icon">
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[9px] font-bold leading-none text-sade-dark bg-sade-gold rounded-full transform translate-x-1 -translate-y-1">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative p-2 text-sade-cream/90 hover:text-sade-gold transition-colors" id="nav-cart-icon">
              <ShoppingBag className="w-5 h-5" />
              {cart.length > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[9px] font-bold leading-none text-sade-dark bg-sade-gold rounded-full transform translate-x-1 -translate-y-1">
                  {cart.reduce((total, item) => total + item.quantity, 0)}
                </span>
              )}
            </Link>

            {/* Notifications Dropdown */}
            {user && (
              <div className="relative">
                <button 
                  onClick={() => {
                    setShowNotif(!showNotif);
                    setShowUserDropdown(false);
                    if (!showNotif && unreadNotifsCount > 0) {
                      markNotificationsRead();
                    }
                  }}
                  className="relative p-2 text-sade-cream/90 hover:text-sade-gold transition-colors"
                  id="nav-notification-button"
                >
                  <Bell className="w-5 h-5" />
                  {unreadNotifsCount > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-sade-terracotta rounded-full ring-2 ring-sade-dark animate-pulse" />
                  )}
                </button>

                <AnimatePresence>
                  {showNotif && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-3 w-80 bg-sade-dark border border-sade-gold/25 rounded-xl shadow-xl overflow-hidden py-2"
                      id="notifications-panel"
                    >
                      <div className="px-4 py-2 border-b border-sade-gold/10 flex justify-between items-center">
                        <span className="font-serif text-sm font-semibold text-sade-gold">Notifikasi</span>
                        {unreadNotifsCount > 0 && (
                          <span className="text-[10px] bg-sade-terracotta/20 text-sade-terracotta px-2 py-0.5 rounded-full">
                            {unreadNotifsCount} Baru
                          </span>
                        )}
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-6 text-center text-xs text-sade-cream/50">
                            Belum ada notifikasi.
                          </div>
                        ) : (
                          notifications.map((notif) => (
                            <div key={notif.id} className="px-4 py-3 border-b border-sade-gold/5 last:border-0 hover:bg-sade-earth/20 transition-colors">
                              <p className="text-xs font-semibold text-sade-cream">{notif.title}</p>
                              <p className="text-[11px] text-sade-cream/60 mt-0.5 leading-relaxed">{notif.message}</p>
                              <span className="text-[9px] text-sade-gold/50 mt-1 block">
                                {new Date(notif.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* User Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => {
                    setShowUserDropdown(!showUserDropdown);
                    setShowNotif(false);
                  }}
                  className="flex items-center gap-1.5 p-1 bg-sade-earth/30 hover:bg-sade-earth/60 border border-sade-gold/15 rounded-full text-sade-cream/90 hover:text-sade-gold transition-all"
                  id="nav-user-dropdown-button"
                >
                  <div className="w-8 h-8 rounded-full bg-sade-gold/20 flex items-center justify-center border border-sade-gold/30 text-sade-gold font-bold text-sm">
                    {user.fullName.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown className="w-4 h-4 text-sade-gold/70" />
                </button>

                <AnimatePresence>
                  {showUserDropdown && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-3 w-56 bg-sade-dark border border-sade-gold/25 rounded-xl shadow-xl overflow-hidden py-1"
                      id="user-dropdown-menu"
                    >
                      <div className="px-4 py-3 border-b border-sade-gold/10">
                        <p className="text-xs font-medium text-sade-cream">{user.fullName}</p>
                        <p className="text-[10px] text-sade-cream/50 mt-0.5 font-mono">@{user.username}</p>
                      </div>

                      {user.role === "ADMIN" ? (
                        <>
                          <Link 
                            to="/admin" 
                            onClick={() => setShowUserDropdown(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs text-sade-cream/95 hover:bg-sade-gold hover:text-sade-dark transition-colors"
                          >
                            <LayoutDashboard className="w-4 h-4" />
                            Dasbor Admin
                          </Link>
                          <Link 
                            to="/admin?tab=settings" 
                            onClick={() => setShowUserDropdown(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs text-sade-cream/95 hover:bg-sade-gold hover:text-sade-dark transition-colors"
                          >
                            <Settings className="w-4 h-4" />
                            Pengaturan Toko
                          </Link>
                        </>
                      ) : (
                        <Link 
                          to="/dashboard" 
                          onClick={() => setShowUserDropdown(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs text-sade-cream/95 hover:bg-sade-gold hover:text-sade-dark transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          Dasbor Saya
                        </Link>
                      )}

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs text-sade-terracotta hover:bg-sade-terracotta/10 border-t border-sade-gold/10 transition-colors mt-1"
                        id="logout-button"
                      >
                        <LogOut className="w-4 h-4" />
                        Keluar
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link 
                to="/login" 
                className="flex items-center gap-1.5 px-5 py-2 text-xs font-medium uppercase tracking-widest bg-sade-gold hover:bg-sade-gold/90 text-sade-dark rounded-md transition-colors"
                id="login-button-link"
              >
                <UserIcon className="w-4 h-4" />
                Masuk
              </Link>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <div className="lg:hidden flex items-center gap-4">
            {user && (
              <Link to="/cart" className="relative p-1.5 text-sade-cream/90" id="mobile-cart-shortcut">
                <ShoppingBag className="w-5 h-5" />
                {cart.length > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[8px] font-bold text-sade-dark bg-sade-gold rounded-full transform translate-x-1 -translate-y-1">
                    {cart.reduce((total, item) => total + item.quantity, 0)}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 text-sade-cream hover:text-sade-gold transition-colors"
              aria-label="Toggle menu"
              id="mobile-menu-trigger"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden w-full bg-sade-dark/98 border-t border-sade-gold/15 overflow-hidden"
            id="mobile-nav-drawer"
          >
            <div className="px-4 pt-4 pb-6 space-y-3">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`block px-3 py-2 text-sm font-medium rounded-md tracking-wider ${
                    isActive(link.path) 
                      ? "text-sade-gold bg-sade-earth/25 border-l-2 border-sade-gold pl-2" 
                      : "text-sade-cream/80 hover:text-sade-gold hover:bg-sade-earth/10"
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              <div className="pt-4 border-t border-sade-gold/10 flex flex-col gap-3">
                <Link 
                  to="/wishlist" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-sm text-sade-cream/80"
                >
                  <Heart className="w-4 h-4 text-sade-gold" />
                  Favorit ({wishlist.length})
                </Link>
                
                {user ? (
                  <>
                    {user.role === "ADMIN" ? (
                      <Link 
                        to="/admin" 
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-sade-cream/80"
                      >
                        <LayoutDashboard className="w-4 h-4 text-sade-gold" />
                        Dasbor Admin
                      </Link>
                    ) : (
                      <Link 
                        to="/dashboard" 
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-sade-cream/80"
                      >
                        <LayoutDashboard className="w-4 h-4 text-sade-gold" />
                        Dasbor Saya
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-sade-terracotta w-full text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Keluar
                    </button>
                  </>
                ) : (
                  <Link 
                    to="/login" 
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-2 px-5 py-3 text-xs uppercase tracking-widest bg-sade-gold text-sade-dark rounded-md font-bold text-center mt-2"
                  >
                    <UserIcon className="w-4 h-4" />
                    Masuk
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
