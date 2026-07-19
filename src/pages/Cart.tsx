/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.tsx";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { motion, AnimatePresence } from "motion/react";
import { Trash2, ShoppingBag, ArrowRight, Tag, Info, AlertCircle } from "lucide-react";

export const Cart: React.FC = () => {
  const { user, cart, updateCartQty, removeFromCart } = useAuth();
  const navigate = useNavigate();

  // Coupon state
  const [coupon, setCoupon] = useState("");
  const [activeCoupon, setActiveCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="text-center py-32 max-w-sm mx-auto" id="cart-guest-box">
        <ShoppingBag className="w-12 h-12 text-sade-gold mx-auto mb-4" />
        <h2 className="font-serif text-xl font-bold text-sade-dark">Keranjang Belanja Terkunci</h2>
        <p className="text-xs text-sade-gray mt-2 leading-relaxed">
          Masuk ke akun Anda untuk menambahkan mahakarya tenun buatan tangan ke keranjang belanja Anda, meminta skema warna khusus, dan melakukan transaksi.
        </p>
        <Link to="/login?redirect=/cart" className="mt-6 inline-block px-5 py-2.5 bg-sade-dark text-sade-cream rounded-lg text-xs font-bold uppercase tracking-widest">
          Masuk Sekarang
        </Link>
      </div>
    );
  }

  // Totals calculations
  const subtotal = cart.reduce((acc, item) => {
    const productPrice = item.product.price * (1 - item.product.discount / 100);
    return acc + productPrice * item.quantity;
  }, 0);

  const discountRate = activeCoupon === "SADEHERITAGE" ? 0.10 : 0.0;
  const couponDiscount = subtotal * discountRate;
  const total = subtotal - couponDiscount;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    const code = coupon.trim().toUpperCase();
    if (code === "SADEHERITAGE") {
      try {
        const res = await axios.get("/api/orders");
        const orders = res.data;
        const alreadyUsed = orders.some((o: any) => o.couponCode === "SADEHERITAGE");
        if (alreadyUsed) {
          setCouponError("Anda sudah pernah menggunakan kode kupon SADEHERITAGE sebelumnya. Kupon ini hanya berlaku sekali per pengguna.");
          return;
        }
        setActiveCoupon("SADEHERITAGE");
        setCoupon("");
      } catch (err) {
        console.error("Gagal memvalidasi kupon:", err);
        setActiveCoupon("SADEHERITAGE");
        setCoupon("");
      }
    } else {
      setCouponError("Kode kupon tidak valid atau telah kedaluwarsa.");
    }
  };

  const handleRemoveCoupon = () => {
    setActiveCoupon(null);
  };

  const handleCheckoutNavigation = () => {
    if (activeCoupon) {
      localStorage.setItem("sade_active_coupon", activeCoupon);
    } else {
      localStorage.removeItem("sade_active_coupon");
    }
    navigate("/checkout");
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-sade-fabric/30 min-h-screen py-12"
      id="cart-page"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.2em] text-sade-gold font-bold">Keranjang Belanja</span>
          <h1 className="text-4xl font-serif text-sade-dark font-bold mt-2">Ringkasan Keranjang Tenun</h1>
          <SadeMotifDivider />
        </div>

        {cart.length === 0 ? (
          <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-12 text-center space-y-4 shadow-sm max-w-lg mx-auto" id="cart-empty-box">
            <ShoppingBag className="w-12 h-12 text-sade-gold mx-auto" />
            <h3 className="font-serif text-lg font-bold text-sade-dark">Keranjang Anda Kosong</h3>
            <p className="text-xs text-sade-gray leading-relaxed max-w-sm mx-auto">
              Keranjang anyaman Anda saat ini kosong. Jelajahi toko untuk menemukan kain tenun Songket kustom dan aksesoris adat Sasak.
            </p>
            <Link 
              to="/shop" 
              className="px-5 py-2.5 bg-sade-dark text-sade-cream text-xs uppercase tracking-wider rounded-lg hover:bg-sade-gold hover:text-sade-dark transition-all inline-block font-semibold"
            >
              Jelajahi Koleksi
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="cart-workspace">
            {/* --- LEFT: SHOPPING ITEMS LIST --- */}
            <div className="lg:col-span-8 space-y-6" id="cart-items-column">
              <AnimatePresence mode="popLayout">
                {cart.map((item) => {
                  const { product } = item;
                  if (!product) return null;
                  const itemPrice = product.price * (1 - product.discount / 100);

                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="bg-sade-light border border-sade-gold/15 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row gap-5 items-start md:items-center justify-between"
                    >
                      {/* Image & Info */}
                      <div className="flex gap-4 items-center">
                        <div className="w-20 h-20 bg-sade-dark rounded-xl overflow-hidden flex-shrink-0">
                          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                        </div>

                        <div>
                          <span className="text-[9px] font-mono uppercase text-sade-gold font-bold">{product.categoryName}</span>
                          <h3 className="font-serif text-sm font-bold text-sade-dark hover:text-sade-gold transition-colors leading-snug">
                            <Link to={`/product/${product.slug}`}>{product.name}</Link>
                          </h3>
                          <p className="text-[10px] text-sade-gray mt-0.5">Ditenun oleh Maestro {product.artisanName}</p>

                          {/* Custom specs callouts */}
                          {item.customOptions && (
                            <div className="mt-2 p-1.5 bg-sade-cream/55 border border-sade-gold/10 rounded-md text-[9px] text-sade-dark/80 space-y-0.5">
                              <p>🎨 <span className="font-semibold text-sade-gray">Skema:</span> {item.customOptions.colorway || "Asli"}</p>
                              <p>📏 <span className="font-semibold text-sade-gray">Ukuran:</span> {item.customOptions.sizeSpecification || "Standar"}</p>
                              {item.customOptions.artisanMessage && (
                                <p className="italic text-[9px] text-sade-gold mt-1">"Pesan: {item.customOptions.artisanMessage}"</p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Quantity & Actions */}
                      <div className="flex items-center justify-between w-full md:w-auto gap-8">
                        {/* Price */}
                        <div className="text-left md:text-right">
                          <span className="price-mono text-xs text-sade-gray block">Harga Satuan</span>
                          <span className="price-mono text-sm text-sade-dark font-bold mt-0.5 block">
                            Rp {itemPrice.toLocaleString()}
                          </span>
                        </div>

                        {/* Qty Selector */}
                        <div className="flex items-center border border-sade-gold/25 bg-sade-cream/25 rounded-md overflow-hidden">
                          <button 
                            onClick={() => {
                              if (item.quantity > 1) updateCartQty(item.id, item.quantity - 1);
                            }}
                            className="px-2.5 py-1.5 text-xs font-bold text-sade-dark hover:bg-sade-cream transition-colors"
                          >
                            -
                          </button>
                          <span className="px-3 text-xs font-mono font-bold text-sade-dark">{item.quantity}</span>
                          <button 
                            onClick={() => {
                              if (item.quantity < product.stock) updateCartQty(item.id, item.quantity + 1);
                            }}
                            className="px-2.5 py-1.5 text-xs font-bold text-sade-dark hover:bg-sade-cream transition-colors"
                          >
                            +
                          </button>
                        </div>

                        {/* Total Price & Delete */}
                        <div className="flex items-center gap-4">
                          <div className="text-right hidden sm:block">
                            <span className="price-mono text-xs text-sade-gray block">Subtotal</span>
                            <span className="price-mono text-sm text-sade-gold font-bold mt-0.5 block">
                              Rp {(itemPrice * item.quantity).toLocaleString()}
                            </span>
                          </div>

                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="p-2 text-sade-gray hover:text-sade-terracotta hover:bg-sade-terracotta/10 rounded-lg transition-colors"
                            aria-label="Remove item"
                            id={`cart-remove-item-${item.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* --- RIGHT: INVOICE GRAND TOTALS PANEL --- */}
            <div className="lg:col-span-4 space-y-6" id="cart-checkout-summary">
              {/* Totals box */}
              <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="font-serif text-sm font-bold text-sade-dark pb-3 border-b border-sade-gold/10">
                  Ringkasan Belanja
                </h3>

                <div className="space-y-2.5 text-xs text-sade-gray font-medium">
                  <div className="flex justify-between">
                    <span>Total Harga Barang</span>
                    <span className="price-mono text-sade-dark">Rp {subtotal.toLocaleString()}</span>
                  </div>

                  {activeCoupon && (
                    <div className="flex justify-between text-sade-terracotta">
                      <span className="flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5" /> Subsidi Koperasi (10%)
                      </span>
                      <span className="price-mono">-Rp {couponDiscount.toLocaleString()}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Estimasi Pengiriman</span>
                    <span className="text-[10px] text-sade-gold font-mono uppercase">Dihitung Saat Pembayaran</span>
                  </div>

                  <div className="border-t border-sade-gold/10 pt-3 flex justify-between items-baseline">
                    <span className="font-serif text-sm font-bold text-sade-dark">Total Belanja</span>
                    <span className="price-mono text-lg text-sade-dark font-bold text-sade-gold">
                      Rp {total.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Checkout button */}
                <button
                  onClick={handleCheckoutNavigation}
                  className="w-full py-3 bg-sade-gold hover:bg-sade-gold/90 text-sade-dark uppercase tracking-widest font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
                  id="checkout-button-trigger"
                >
                  Lanjut ke Pembayaran
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Coupon Box */}
              <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-6 shadow-sm space-y-3">
                <h4 className="font-serif text-xs font-bold text-sade-dark">Gunakan Kode Promo Koperasi</h4>
                
                {activeCoupon ? (
                  <div className="flex items-center justify-between p-2.5 bg-sade-gold/10 border border-sade-gold/30 rounded-lg text-xs" id="active-coupon-badge">
                    <span className="font-mono text-sade-gold font-bold flex items-center gap-1.5">
                      🎟️ {activeCoupon} Berhasil Digunakan!
                    </span>
                    <button 
                      onClick={handleRemoveCoupon}
                      className="text-[10px] text-sade-terracotta font-bold hover:underline"
                    >
                      Hapus
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2" id="cart-coupon-form">
                    <input
                      type="text"
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value)}
                      placeholder="contoh: SADEHERITAGE"
                      className="flex-1 bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none uppercase"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-sade-dark hover:bg-sade-gold hover:text-sade-dark text-sade-cream text-xs font-bold uppercase tracking-wider rounded-lg transition-all"
                    >
                      Gunakan
                    </button>
                  </form>
                )}

                {couponError && (
                  <p className="text-[10px] text-sade-terracotta font-medium flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {couponError}
                  </p>
                )}

                <div className="p-3 bg-sade-cream/35 border border-sade-gold/10 rounded-lg flex gap-2 text-[10px] text-sade-gray leading-relaxed">
                  <Info className="w-4 h-4 text-sade-gold flex-shrink-0 mt-0.5" />
                  <span>Coba masukkan kode <span className="font-bold text-sade-gold font-mono">SADEHERITAGE</span> untuk mendapatkan potongan harga kebudayaan Sasak sebesar 10%.</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
