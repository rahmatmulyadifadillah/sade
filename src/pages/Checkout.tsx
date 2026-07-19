/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.tsx";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { motion } from "motion/react";
import { CreditCard, ShoppingBag, Truck, MapPin, ClipboardList, AlertCircle } from "lucide-react";

interface ShippingOption {
  id: string;
  name: string;
  cost: number;
  etd: string;
}

export const Checkout: React.FC = () => {
  const { user, cart, fetchCart, fetchNotifications } = useAuth();
  const navigate = useNavigate();

  // Address Form States
  const [shippingAddress, setShippingAddress] = useState({
    recipientName: user?.fullName || "",
    phone: user?.phone || "",
    street: "",
    city: "",
    province: "",
    postalCode: ""
  });

  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([
    { id: "jne_reg", name: "Kurir JNE Reguler", cost: 25000, etd: "3-5 Hari Kerja" },
    { id: "jnt_express", name: "Kurir J&T Ekspres", cost: 30000, etd: "2-3 Hari Kerja" },
    { id: "sicepat_reg", name: "SiCepat Layanan Best", cost: 20000, etd: "3-4 Hari Kerja" },
    { id: "pos_indo", name: "POS Indonesia Kilat Khusus", cost: 18000, etd: "4-6 Hari Kerja" }
  ]);

  const [selectedCourier, setSelectedCourier] = useState<string>("jne_reg");
  const [coupon, setCoupon] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate("/login?redirect=/checkout");
    } else if (cart.length === 0) {
      navigate("/cart");
    }

    // Check for saved coupon from cart page
    const storedCoupon = localStorage.getItem("sade_active_coupon");
    if (storedCoupon) {
      axios.get("/api/orders")
        .then(res => {
          const orders = res.data;
          const alreadyUsed = orders.some((o: any) => o.couponCode === "SADEHERITAGE");
          if (alreadyUsed) {
            setCoupon(null);
            localStorage.removeItem("sade_active_coupon");
            setError("Kupon SADEHERITAGE yang Anda gunakan telah dihapus karena sudah pernah digunakan sebelumnya.");
          } else {
            setCoupon(storedCoupon);
          }
        })
        .catch(() => {
          setCoupon(storedCoupon);
        });
    }
  }, [user, cart, navigate]);

  const activeShipping = shippingOptions.find(o => o.id === selectedCourier) || shippingOptions[0];

  const subtotal = cart.reduce((acc, item) => {
    const productPrice = item.product.price * (1 - item.product.discount / 100);
    return acc + productPrice * item.quantity;
  }, 0);

  const discountRate = coupon === "SADEHERITAGE" ? 0.10 : 0.0;
  const couponDiscount = subtotal * discountRate;
  const total = subtotal - couponDiscount + activeShipping.cost;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);

    const { recipientName, phone, street, city, province, postalCode } = shippingAddress;
    if (!recipientName || !phone || !street || !city || !province || !postalCode) {
      setError("Silakan lengkapi seluruh detail alamat pengiriman Anda.");
      return;
    }

    setSubmitting(true);
    try {
      const orderPayload = {
        recipientName,
        phone,
        street,
        city,
        province,
        postalCode,
        courier: activeShipping.name,
        shippingCost: activeShipping.cost,
        couponCode: coupon || undefined
      };

      const res = await axios.post("/api/orders", orderPayload);
      const createdOrder = res.data;

      // Clear the saved active coupon
      localStorage.removeItem("sade_active_coupon");

      // Refetch cart & notifications
      await fetchCart();
      await fetchNotifications();

      // Redirect immediately to payment details screen
      navigate(`/payment/${createdOrder.id}`);
    } catch (err: any) {
      console.error("Order placement failed:", err);
      setError(err.response?.data?.error || "Gagal memproses pesanan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-sade-fabric/30 min-h-screen py-12"
      id="checkout-page"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.2em] text-sade-gold font-bold">Pembayaran Aman</span>
          <h1 className="text-4xl font-serif text-sade-dark font-bold mt-2">Pengiriman & Faktur</h1>
          <SadeMotifDivider />
        </div>

        {error && (
          <div className="bg-sade-terracotta/10 border border-sade-terracotta/30 text-sade-terracotta text-xs p-4 rounded-xl flex items-start gap-2.5 max-w-3xl mx-auto mb-8" id="checkout-error-box">
            <AlertCircle className="w-4.5 h-4.5 mt-0.5 flex-shrink-0" />
            <p className="leading-relaxed font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="checkout-form-workspace">
          {/* --- LEFT SIDE: ADDRESS FORM & COURIERS --- */}
          <div className="lg:col-span-8 space-y-6" id="checkout-inputs-column">
            {/* 1. Address Form */}
            <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-serif text-sm font-bold text-sade-dark pb-2 border-b border-sade-gold/10 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sade-gold" />
                Alamat Tujuan Pengiriman
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Nama Lengkap Penerima *</label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.recipientName}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, recipientName: e.target.value })}
                    placeholder="contoh: John Doe"
                    className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Nomor Telepon *</label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.phone}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                    placeholder="contoh: +62 812-3456-7890"
                    className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Nama Jalan, Nama Desa, RT/RW, Dusun *</label>
                <input
                  type="text"
                  required
                  value={shippingAddress.street}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                  placeholder="contoh: Jl. Raya Senggigi No. 12, Dusun Sade, RT 01"
                  className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Kota / Kabupaten *</label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    placeholder="contoh: Lombok Tengah"
                    className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Provinsi *</label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.province}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, province: e.target.value })}
                    placeholder="contoh: Nusa Tenggara Barat"
                    className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Kode Pos *</label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.postalCode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                    placeholder="contoh: 83573"
                    className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 2. Courier Selector */}
            <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-serif text-sm font-bold text-sade-dark pb-2 border-b border-sade-gold/10 flex items-center gap-2">
                <Truck className="w-4 h-4 text-sade-gold" />
                Pilihan Jasa Ekspedisi / Kurir
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="courier-selector-grid">
                {shippingOptions.map((option) => (
                  <label
                    key={option.id}
                    className={`p-4 border rounded-xl flex items-start justify-between cursor-pointer transition-all ${
                      selectedCourier === option.id
                        ? "border-sade-gold bg-sade-gold/5"
                        : "border-sade-gold/15 hover:border-sade-gold hover:bg-sade-cream/20"
                    }`}
                  >
                    <div className="flex gap-3">
                      <input
                        type="radio"
                        name="courier_option"
                        value={option.id}
                        checked={selectedCourier === option.id}
                        onChange={() => setSelectedCourier(option.id)}
                        className="mt-1 h-4 w-4 border-sade-gold/30 text-sade-gold focus:ring-sade-gold"
                      />
                      <div>
                        <p className="text-xs font-semibold text-sade-dark">{option.name}</p>
                        <p className="text-[10px] text-sade-gray font-mono mt-0.5">⏱️ {option.etd}</p>
                      </div>
                    </div>
                    <span className="price-mono text-xs font-bold text-sade-dark">
                      Rp {option.cost.toLocaleString()}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* --- RIGHT SIDE: SUMMARY & ACTION --- */}
          <div className="lg:col-span-4 space-y-6" id="checkout-invoice-column">
            <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-serif text-sm font-bold text-sade-dark pb-3 border-b border-sade-gold/10 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-sade-gold" />
                Ringkasan Faktur / Belanja
              </h3>

              {/* Items Summary list */}
              <div className="max-h-40 overflow-y-auto space-y-3 pr-2 border-b border-sade-gold/10 pb-4">
                {cart.map((item) => {
                  const productPrice = item.product.price * (1 - item.product.discount / 100);
                  return (
                    <div key={item.id} className="flex gap-2 justify-between text-xs">
                      <span className="text-sade-dark/85 font-medium flex-1 truncate">
                        {item.product.name} <span className="text-[10px] text-sade-gold font-mono font-bold">x{item.quantity}</span>
                      </span>
                      <span className="price-mono text-sade-dark flex-shrink-0 font-medium">
                        Rp {(productPrice * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Calculations block */}
              <div className="space-y-2.5 text-xs text-sade-gray font-medium">
                <div className="flex justify-between">
                  <span>Total Harga Barang</span>
                  <span className="price-mono text-sade-dark">Rp {subtotal.toLocaleString()}</span>
                </div>

                {couponDiscount > 0 && (
                  <div className="flex justify-between text-sade-terracotta">
                     <span>Diskon (10%)</span>
                     <span className="price-mono">-Rp {couponDiscount.toLocaleString()}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Biaya Pengiriman</span>
                  <span className="price-mono text-sade-dark">Rp {activeShipping.cost.toLocaleString()}</span>
                </div>

                <div className="border-t border-sade-gold/10 pt-3 flex justify-between items-baseline">
                  <span className="font-serif text-sm font-bold text-sade-dark">Total Tagihan</span>
                  <span className="price-mono text-lg text-sade-dark font-bold text-sade-gold">
                    Rp {total.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-sade-gold hover:bg-sade-gold/90 text-sade-dark uppercase tracking-widest font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
                id="submit-checkout-order-btn"
              >
                {submitting ? "Memproses Pesanan..." : "Buat Pesanan & Bayar"}
                <CreditCard className="w-4 h-4" />
              </button>

              <p className="text-[10px] text-center text-sade-gray font-medium leading-relaxed">
                🛡️ Pembuatan pesanan akan menghasilkan faktur digital yang tercatat resmi pada sistem Koperasi Tenun Sade.
              </p>
            </div>
          </div>
        </form>
      </div>
    </motion.div>
  );
};
