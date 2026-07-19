/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.tsx";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, MapPin, ClipboardList, ShoppingBag, Gift,
  CheckCircle2, Clock, AlertCircle, RefreshCw, Send, Save
} from "lucide-react";
import { Order } from "../types.ts";

export const UserDashboard: React.FC = () => {
  const { user, token, logout, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"orders" | "profile">("orders");

  // Profile Form States
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate("/login?redirect=/dashboard");
      return;
    }

    // Populate profile details
    setFullName(user.fullName);
    setUsername(user.username);
    setPhone(user.phone);

    const savedAddress = (user as any).addressBook || {};
    setStreet(savedAddress.street || "");
    setCity(savedAddress.city || "");
    setProvince(savedAddress.province || "");
    setPostalCode(savedAddress.postalCode || "");

    loadUserOrders();
  }, [user, navigate]);

  const loadUserOrders = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/orders");
      setOrders(res.data);
    } catch (err) {
      console.error("Failed to fetch user orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaveSuccess(false);

    try {
      const addressBook = { street, city, province, postalCode };
      await updateProfile({ fullName, username, phone, addressBook });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error("Profile saving failed:", err);
      setError(err.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  // Reward points: each 100K Rp spent accumulates 1 loyalty point!
  const totalSpent = orders
    .filter(o => ["PAID", "SHIPPED", "DELIVERED"].includes(o.status))
    .reduce((sum, o) => sum + o.total, 0);
  const accumulatedPoints = Math.floor(totalSpent / 100000);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-sade-fabric/30 min-h-screen py-12"
      id="user-dashboard-page"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Profile Welcome Header */}
        <div className="bg-sade-dark text-sade-cream rounded-3xl p-8 border border-sade-gold/25 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-sade-pattern opacity-5" />
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-sade-gold/20 flex items-center justify-center border-2 border-sade-gold text-sade-gold font-bold text-2xl">
              {user?.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="text-[10px] text-sade-gold font-mono uppercase tracking-widest font-bold">Panel Pembeli</span>
              <h1 className="text-2xl font-serif text-sade-cream font-bold mt-0.5">Selamat Datang, {user?.fullName}</h1>
              <p className="text-xs text-sade-cream/60 mt-1 font-mono">ID Koperasi: #{user?.id.substring(0, 8)}</p>
            </div>
          </div>

          {/* Loyalty Reward Points Badge */}
          <div className="relative z-10 bg-sade-cream/10 border border-sade-gold/30 p-4 rounded-2xl flex items-center gap-3" id="reward-points-badge">
            <Gift className="w-8 h-8 text-sade-gold" />
            <div>
              <p className="text-[9px] uppercase font-mono tracking-wider text-sade-gold">Poin Apresiasi Pengrajin</p>
              <p className="text-xl font-mono font-bold text-sade-cream mt-0.5">{accumulatedPoints} XP</p>
              <p className="text-[9px] text-sade-cream/50 mt-0.5">Total Belanja: Rp {totalSpent.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Workspace Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* --- LEFT SIDEBAR: SELECTORS --- */}
          <aside className="lg:col-span-3 bg-sade-light border border-sade-gold/15 rounded-2xl p-6 shadow-sm space-y-4">
            <button
              onClick={() => setActiveTab("orders")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
                activeTab === "orders"
                  ? "bg-sade-dark text-sade-cream shadow"
                  : "text-sade-dark hover:bg-sade-cream/30"
              }`}
            >
              <ClipboardList className="w-4 h-4 text-sade-gold" />
              Transaksi Pesanan
            </button>

            <button
              onClick={() => setActiveTab("profile")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
                activeTab === "profile"
                  ? "bg-sade-dark text-sade-cream shadow"
                  : "text-sade-dark hover:bg-sade-cream/30"
              }`}
            >
              <User className="w-4 h-4 text-sade-gold" />
              Detail Profil
            </button>
          </aside>

          {/* --- RIGHT SIDE: ACTIVE TAB VIEW --- */}
          <main className="lg:col-span-9" id="user-dashboard-main-content">
            {activeTab === "orders" && (
              <div className="space-y-6" id="dashboard-orders-tab">
                <h2 className="font-serif text-lg font-bold text-sade-dark border-b border-sade-gold/10 pb-3">
                  Pesanan & Transaksi Tenun Saya
                </h2>

                {loading ? (
                  <div className="flex flex-col justify-center items-center py-16 text-sade-gold gap-2">
                    <RefreshCw className="w-6 h-6 animate-spin" />
                    <span className="font-mono text-xs">Mencocokkan data...</span>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-12 text-center space-y-4 shadow-sm" id="dashboard-orders-empty">
                    <ShoppingBag className="w-12 h-12 text-sade-gold mx-auto" />
                    <h3 className="font-serif text-base font-bold text-sade-dark">Belum Ada Pesanan</h3>
                    <p className="text-xs text-sade-gray leading-relaxed max-w-sm mx-auto">
                      Anda belum membuat pesanan tenun apa pun. Jelajahi pasar kami untuk membeli kain tenun.
                    </p>
                    <Link to="/shop" className="px-5 py-2.5 bg-sade-dark text-sade-cream text-xs uppercase tracking-wider rounded-lg font-semibold inline-block">
                      Jelajahi Toko
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4" id="dashboard-orders-list">
                    {orders.map((order) => (
                      <div 
                        key={order.id} 
                        className="bg-sade-light border border-sade-gold/15 rounded-2xl p-6 shadow-sm space-y-4"
                      >
                        {/* Summary Row */}
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sade-gold/10 pb-4">
                          <div>
                            <span className="text-[10px] text-sade-gray font-mono">Referensi Faktur</span>
                            <h4 className="text-xs font-mono font-bold text-sade-dark mt-0.5">#{order.id}</h4>
                          </div>

                          <div>
                            <span className="text-[10px] text-sade-gray block text-right">Tanggal Faktur</span>
                            <span className="text-xs font-bold text-sade-dark mt-0.5 block">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] text-sade-gray block text-right">Status Pesanan</span>
                            <div className="mt-1">
                              {order.status === "PENDING_PAYMENT" && (
                                <span className="bg-amber-100 text-amber-800 text-[10px] px-2.5 py-1 rounded-full font-bold border border-amber-200">
                                  MENUNGGU PEMBAYARAN
                                </span>
                              )}
                              {order.status === "AWAITING_VERIFICATION" && (
                                <span className="bg-blue-100 text-blue-800 text-[10px] px-2.5 py-1 rounded-full font-bold border border-blue-200">
                                  MENUNGGU VERIFIKASI
                                </span>
                              )}
                              {order.status === "PAID" && (
                                <span className="bg-green-100 text-green-800 text-[10px] px-2.5 py-1 rounded-full font-bold border border-green-200">
                                  SUDAH DIBAYAR
                                </span>
                              )}
                              {order.status === "SHIPPED" && (
                                <span className="bg-purple-100 text-purple-800 text-[10px] px-2.5 py-1 rounded-full font-bold border border-purple-200">
                                  DIKIRIM ({order.trackingNumber || "PROSES"})
                                </span>
                              )}
                              {order.status === "DELIVERED" && (
                                <span className="bg-green-100 text-green-800 text-[10px] px-2.5 py-1 rounded-full font-bold border border-green-200">
                                  DITERIMA
                                </span>
                              )}
                              {order.status === "REJECTED" && (
                                <span className="bg-red-100 text-red-800 text-[10px] px-2.5 py-1 rounded-full font-bold border border-red-200">
                                  DITOLAK
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* List items Summary */}
                        <div className="space-y-2.5">
                          {order.items.map((item, i) => (
                            <div key={i} className="flex justify-between text-xs font-medium text-sade-dark/90">
                              <span>
                                {item.productName} <span className="text-[10px] text-sade-gold font-mono font-bold">x{item.quantity}</span>
                              </span>
                              <span className="price-mono">Rp {(item.price * item.quantity).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>

                        {/* Actions row */}
                        <div className="border-t border-sade-gold/5 pt-4 flex flex-wrap items-center justify-between gap-4">
                          <div className="text-left">
                            <span className="text-[10px] text-sade-gray block">Total Tagihan</span>
                            <span className="price-mono text-sm text-sade-gold font-bold mt-0.5 block">
                              Rp {order.total.toLocaleString()}
                            </span>
                          </div>

                          <div className="flex gap-2">
                            {order.status === "PENDING_PAYMENT" && (
                              <Link 
                                to={`/payment/${order.id}`}
                                className="px-4 py-2 bg-sade-gold hover:bg-sade-gold/90 text-sade-dark text-xs uppercase tracking-widest font-bold rounded-lg shadow-sm"
                                id={`pay-order-action-${order.id}`}
                              >
                                Unggah Bukti Pembayaran
                              </Link>
                            )}
                            
                            {(order.status === "AWAITING_VERIFICATION" || ["PAID", "SHIPPED", "DELIVERED"].includes(order.status)) && (
                              <Link 
                                to={`/payment/${order.id}`}
                                className="px-4 py-2 border border-sade-gold/25 bg-sade-cream/25 text-sade-dark text-xs uppercase tracking-widest font-bold rounded-lg"
                                id={`view-order-action-${order.id}`}
                              >
                                Lihat Detail Pembayaran
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "profile" && (
              <div className="space-y-6" id="dashboard-profile-tab">
                <h2 className="font-serif text-lg font-bold text-sade-dark border-b border-sade-gold/10 pb-3">
                  Ubah Profil Pribadi & Alamat
                </h2>

                {saveSuccess && (
                  <div className="bg-green-100 border border-green-300 text-green-800 text-xs p-3.5 rounded-xl flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>Profil pribadi dan alamat pengiriman Anda berhasil diperbarui!</span>
                  </div>
                )}

                {error && (
                  <div className="bg-sade-terracotta/10 border border-sade-terracotta/30 text-sade-terracotta text-xs p-3.5 rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleProfileSave} className="space-y-6" id="profile-edit-inputs-form">
                  <div className="bg-sade-light border border-sade-gold/15 p-6 rounded-2xl shadow-sm space-y-4">
                    <h3 className="font-serif text-xs uppercase tracking-widest font-bold text-sade-gold">Informasi Pribadi</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Nama Lengkap</label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Nama Pengguna</label>
                        <input
                          type="text"
                          required
                          value={username}
                          onChange={(e) => setUsername(e.target.value.toLowerCase().trim())}
                          className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Nomor Telepon</label>
                        <input
                          type="text"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-sade-light border border-sade-gold/15 p-6 rounded-2xl shadow-sm space-y-4">
                    <h3 className="font-serif text-xs uppercase tracking-widest font-bold text-sade-gold">Buku Alamat Pengiriman Utama</h3>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Jalan, RT/RW, Dusun/Desa</label>
                      <input
                        type="text"
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        placeholder="contoh: Jalan Raya Senggigi No. 12, RT 02 Dusun Sade"
                        className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Kota / Kabupaten</label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="contoh: Lombok Tengah"
                          className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Provinsi</label>
                        <input
                          type="text"
                          value={province}
                          onChange={(e) => setProvince(e.target.value)}
                          placeholder="contoh: Nusa Tenggara Barat"
                          className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Kode Pos</label>
                        <input
                          type="text"
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          placeholder="contoh: 83573"
                          className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full py-3 bg-sade-gold hover:bg-sade-gold/90 text-sade-dark uppercase tracking-widest font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
                    id="save-profile-btn"
                  >
                    {saving ? "Menyimpan Perubahan..." : "Simpan Informasi Alamat"}
                    <Save className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </main>
        </div>
      </div>
    </motion.div>
  );
};
