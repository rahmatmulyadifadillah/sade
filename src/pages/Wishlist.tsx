/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.tsx";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { motion, AnimatePresence } from "motion/react";
import { Trash2, ShoppingBag, Eye, Heart, AlertCircle } from "lucide-react";

export const Wishlist: React.FC = () => {
  const { user, wishlist, removeFromWishlist, addToCart } = useAuth();

  if (!user) {
    return (
      <div className="text-center py-32 max-w-sm mx-auto" id="wishlist-guest-box">
        <Heart className="w-12 h-12 text-sade-gold mx-auto mb-4" />
        <h2 className="font-serif text-xl font-bold text-sade-dark">Keinginan Tersimpan Terkunci</h2>
        <p className="text-xs text-sade-gray mt-2 leading-relaxed">
          Masuk ke akun Sade Anda untuk menyimpan pola tenun khusus dan mahakarya tenun pilihan ke daftar pribadi Anda.
        </p>
        <Link to="/login?redirect=/wishlist" className="mt-6 inline-block px-5 py-2.5 bg-sade-dark text-sade-cream rounded-lg text-xs font-bold uppercase tracking-widest">
          Masuk Sekarang
        </Link>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-sade-fabric/30 min-h-screen py-12"
      id="wishlist-page"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.2em] text-sade-gold font-bold">Koleksi Tersimpan</span>
          <h1 className="text-4xl font-serif text-sade-dark font-bold mt-2">Daftar Keinginan Saya</h1>
          <SadeMotifDivider />
        </div>

        {wishlist.length === 0 ? (
          <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-12 text-center space-y-4 shadow-sm max-w-lg mx-auto" id="wishlist-empty-box">
            <AlertCircle className="w-12 h-12 text-sade-gold mx-auto" />
            <h3 className="font-serif text-lg font-bold text-sade-dark">Daftar Keinginan Anda Kosong</h3>
            <p className="text-xs text-sade-gray leading-relaxed max-w-sm mx-auto">
              Jelajahi koleksi kain katun pewarna alami kami, selendang tenun, dan songket berhias benang emas untuk mengisi daftar Anda.
            </p>
            <Link 
              to="/shop" 
              className="px-5 py-2.5 bg-sade-dark text-sade-cream text-xs uppercase tracking-wider rounded-lg hover:bg-sade-gold hover:text-sade-dark transition-all inline-block font-semibold"
            >
              Mulai Jelajahi Katalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8" id="wishlist-grid">
            <AnimatePresence>
              {wishlist.map((item) => {
                const { product } = item;
                if (!product) return null;
                const price = product.price * (1 - product.discount / 100);

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="luxury-card rounded-2xl overflow-hidden flex flex-col h-full border border-sade-gold/15 bg-sade-light"
                  >
                    <div className="relative h-56 bg-sade-dark overflow-hidden">
                      <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                      <button
                        onClick={() => removeFromWishlist(item.id)}
                        className="absolute top-3 right-3 p-2.5 bg-sade-light/90 text-sade-terracotta rounded-full shadow hover:bg-sade-light hover:scale-105 active:scale-95 transition-all"
                        aria-label="Remove item"
                        id={`remove-wish-btn-${item.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-5 flex-grow flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] font-mono uppercase tracking-widest text-sade-gold font-bold">
                          {product.categoryName}
                        </span>
                        <h3 className="font-serif text-sm font-bold text-sade-dark mt-1 hover:text-sade-gold transition-colors">
                          <Link to={`/product/${product.slug}`}>{product.name}</Link>
                        </h3>
                        <p className="price-mono text-xs text-sade-dark font-bold mt-2">
                          Rp {price.toLocaleString()}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-sade-gold/5 flex gap-2">
                        <Link 
                          to={`/product/${product.slug}`}
                          className="p-2.5 bg-sade-cream/30 text-sade-dark hover:bg-sade-cream border border-sade-gold/20 rounded-lg flex items-center justify-center transition-colors"
                        >
                          <Eye className="w-4.5 h-4.5" />
                        </Link>
                        
                        {product.stock > 0 ? (
                          <button
                            onClick={async () => {
                              await addToCart(product.id, 1);
                              await removeFromWishlist(item.id);
                            }}
                            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-sade-gold hover:bg-sade-gold/90 text-sade-dark text-xs uppercase tracking-widest font-bold rounded-lg shadow-sm"
                            id={`wishlist-to-cart-btn-${item.id}`}
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            Pindahkan ke Keranjang
                          </button>
                        ) : (
                          <span className="flex-1 text-center py-2.5 text-[10px] uppercase font-mono font-bold bg-sade-gray/15 text-sade-gray rounded-lg">
                            Sedang Ditenun
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
};
