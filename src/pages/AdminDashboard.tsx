/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.tsx";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart3, Users, ShoppingBag, DollarSign, Check, X, Truck, 
  Settings, PenTool, Image as ImageIcon, ClipboardList, Plus, 
  Trash2, Edit, Save, ZoomIn, Eye, Activity, RefreshCw
} from "lucide-react";
import { Order, Product, BlogPost, GalleryItem, WebsiteSettings, ActivityLog } from "../types.ts";

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";

  // Catalog / Global stats states
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Zooming uploader receipt state
  const [zoomImg, setZoomImg] = useState<string | null>(null);

  // Product CRUD Form States
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: "", categoryId: "cat_songket", categoryName: "Songket Subahnale",
    price: 0, discount: 0, stock: 10, rating: 5.0, artisanName: "",
    daysToWeave: 30, description: "", motifStory: "", images: [""]
  });

  // Settings Form State
  const [settingsForm, setSettingsForm] = useState<WebsiteSettings | null>(null);

  // Order verify state
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [shipId, setShipId] = useState<string | null>(null);
  const [trackingNo, setTrackingNo] = useState("");

  useEffect(() => {
    if (!user || user.role !== "ADMIN") {
      navigate("/");
      return;
    }
    loadAdminData();
  }, [user, navigate]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [ordRes, prodRes, blogRes, galRes, setRes, logRes] = await Promise.all([
        axios.get("/api/admin/orders"),
        axios.get("/api/products"),
        axios.get("/api/blogs"),
        axios.get("/api/gallery"),
        axios.get("/api/settings"),
        axios.get("/api/admin/logs")
      ]);

      setOrders(ordRes.data);
      setProducts(prodRes.data);
      setBlogs(blogRes.data);
      setGallery(galRes.data);
      setSettings(setRes.data);
      setSettingsForm(setRes.data);
      setLogs(logRes.data);
    } catch (err) {
      console.error("Failed loading admin panels:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab: string) => {
    setSearchParams({ tab });
  };

  // --- STATS OVERVIEW ---
  const paidOrders = orders.filter(o => ["PAID", "SHIPPED", "DELIVERED"].includes(o.status));
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const totalSalesCount = paidOrders.length;
  const uniqueBuyers = new Set(orders.map(o => o.userId)).size;

  // --- ORDER APPROVALS / ACTIONS ---
  const handleApproveOrder = async (orderId: string) => {
    try {
      await axios.post(`/api/orders/${orderId}/verify`, { decision: "APPROVE" });
      await loadAdminData();
    } catch (err) {
      console.error("Order approval error:", err);
    }
  };

  const handleRejectOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectId) return;

    try {
      await axios.post(`/api/orders/${rejectId}/verify`, { decision: "REJECT", reason: rejectReason });
      setRejectId(null);
      setRejectReason("");
      await loadAdminData();
    } catch (err) {
      console.error("Order rejection error:", err);
    }
  };

  const handleShipOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipId || !trackingNo) return;

    try {
      await axios.post(`/api/orders/${shipId}/ship`, { trackingNumber: trackingNo });
      setShipId(null);
      setTrackingNo("");
      await loadAdminData();
    } catch (err) {
      console.error("Shipping order error:", err);
    }
  };

  // --- PRODUCT CRUD SUBMISSIONS ---
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...productForm,
        price: Number(productForm.price),
        discount: Number(productForm.discount),
        stock: Number(productForm.stock),
        rating: Number(productForm.rating),
        daysToWeave: Number(productForm.daysToWeave)
      };

      if (editingProduct) {
        await axios.put(`/api/admin/products/${editingProduct.id}`, payload);
      } else {
        await axios.post("/api/admin/products", payload);
      }

      setShowProductForm(false);
      setEditingProduct(null);
      resetProductForm();
      await loadAdminData();
    } catch (err) {
      console.error("Product submit error:", err);
    }
  };

  const handleEditProductClick = (prod: Product) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name, categoryId: prod.categoryId, categoryName: prod.categoryName,
      price: prod.price, discount: prod.discount, stock: prod.stock, rating: prod.rating,
      artisanName: prod.artisanName, daysToWeave: prod.daysToWeave, description: prod.description,
      motifStory: prod.motifStory, images: prod.images
    });
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus produk ini?")) return;
    try {
      await axios.delete(`/api/admin/products/${id}`);
      await loadAdminData();
    } catch (err) {
      console.error("Delete product error:", err);
    }
  };

  const resetProductForm = () => {
    setProductForm({
      name: "", categoryId: "cat_songket", categoryName: "Songket Subahnale",
      price: 0, discount: 0, stock: 10, rating: 5.0, artisanName: "",
      daysToWeave: 30, description: "", motifStory: "", images: ["https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80"]
    });
  };

  // --- SETTINGS SUBMIT ---
  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;

    try {
      await axios.put("/api/settings", settingsForm);
      await loadAdminData();
      alert("Pengaturan berhasil diperbarui!");
    } catch (err) {
      console.error("Settings update error:", err);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-sade-fabric/30 min-h-screen py-12"
      id="admin-dashboard-page"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Admin Welcome Header */}
        <div className="bg-sade-dark text-sade-cream rounded-3xl p-8 border border-sade-gold/25 shadow-md flex justify-between items-center mb-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-sade-pattern opacity-5" />
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-sade-gold/20 flex items-center justify-center border-2 border-sade-gold text-sade-gold font-bold text-xl">
              ⚙️
            </div>
            <div>
              <span className="text-[9px] text-sade-gold font-mono uppercase tracking-widest font-bold">Kantor Pusat Desa Sade, Lombok</span>
              <h1 className="text-2xl font-serif text-sade-cream font-bold mt-0.5">Konsol Manajemen Admin</h1>
              <p className="text-xs text-sade-cream/60 mt-0.5 font-mono">Sesi Ketua: Rahmat Mulyadi Fadillah</p>
            </div>
          </div>
        </div>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* --- LEFT SIDEBAR NAV --- */}
          <aside className="lg:col-span-3 bg-sade-light border border-sade-gold/15 rounded-2xl p-6 shadow-sm space-y-4">
            {[
              { id: "overview", label: "Statistik Ringkasan", icon: <BarChart3 className="w-4 h-4" /> },
              { id: "orders", label: "Verifikasi Pembayaran", icon: <ClipboardList className="w-4 h-4" /> },
              { id: "products", label: "Kelola Produk", icon: <ShoppingBag className="w-4 h-4" /> },
              { id: "settings", label: "Pengaturan Toko", icon: <Settings className="w-4 h-4" /> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
                  activeTab === tab.id
                    ? "bg-sade-dark text-sade-cream shadow"
                    : "text-sade-dark hover:bg-sade-cream/30"
                }`}
              >
                <span className="text-sade-gold">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </aside>

          {/* --- RIGHT SIDE TAB CONTENT --- */}
          <main className="lg:col-span-9" id="admin-main-view">
            {loading ? (
              <div className="flex flex-col justify-center items-center py-20 text-sade-gold gap-2">
                <RefreshCw className="w-8 h-8 animate-spin" />
                <span className="font-mono text-xs">Menyusun database...</span>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {/* 1. TAB: OVERVIEW */}
                {activeTab === "overview" && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="space-y-8"
                    key="tab-overview"
                  >
                    <h2 className="font-serif text-lg font-bold text-sade-dark">Analisis Penjualan & Aktivitas Tenun</h2>
                    
                    {/* Micro Stats Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="bg-sade-light border border-sade-gold/15 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                        <div className="p-3.5 bg-sade-gold/10 text-sade-gold rounded-xl">
                          <DollarSign className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] text-sade-gray uppercase font-mono">Pendapatan Kotor</p>
                          <p className="text-base font-bold text-sade-dark mt-0.5 price-mono">Rp {totalRevenue.toLocaleString()}</p>
                        </div>
                      </div>

                      <div className="bg-sade-light border border-sade-gold/15 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                        <div className="p-3.5 bg-sade-gold/10 text-sade-gold rounded-xl">
                          <ShoppingBag className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] text-sade-gray uppercase font-mono">Penjualan Berhasil</p>
                          <p className="text-base font-bold text-sade-dark mt-0.5 font-mono">{totalSalesCount} Pesanan</p>
                        </div>
                      </div>

                      <div className="bg-sade-light border border-sade-gold/15 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                        <div className="p-3.5 bg-sade-gold/10 text-sade-gold rounded-xl">
                          <Users className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] text-sade-gray uppercase font-mono">Pembeli Seni</p>
                          <p className="text-base font-bold text-sade-dark mt-0.5 font-mono">{uniqueBuyers} Pengguna</p>
                        </div>
                      </div>

                      <div className="bg-sade-light border border-sade-gold/15 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                        <div className="p-3.5 bg-sade-gold/10 text-sade-gold rounded-xl">
                          <Activity className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] text-sade-gray uppercase font-mono">Tugas Tertunda</p>
                          <p className="text-base font-bold text-sade-dark mt-0.5 font-mono">
                            {orders.filter(o => o.status === "AWAITING_VERIFICATION").length} Verifikasi
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Live System Activity Logs */}
                    <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-6 shadow-sm space-y-4">
                      <h3 className="font-serif text-sm font-bold text-sade-dark flex items-center gap-2">
                        <Activity className="w-4.5 h-4.5 text-sade-gold" />
                        Catatan Aktivitas Sistem Real-Time
                      </h3>

                      <div className="max-h-72 overflow-y-auto space-y-3 pr-2">
                        {logs.map((log) => (
                          <div key={log.id} className="p-3 bg-sade-cream/25 border border-sade-gold/10 rounded-xl flex justify-between items-center text-xs">
                            <div className="flex gap-2 items-center">
                              <span className="text-sade-gold font-bold">[{log.username}]</span>
                              <span className="text-sade-dark/85 font-medium">{log.activity}</span>
                            </div>
                            <span className="text-[9px] text-sade-gray font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 2. TAB: ORDERS VERIFICATION */}
                {activeTab === "orders" && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="space-y-6"
                    key="tab-orders"
                  >
                    <h2 className="font-serif text-lg font-bold text-sade-dark">Antrean Verifikasi Bukti Transfer</h2>

                    <div className="space-y-4" id="verification-orders-queue">
                      {orders.map((order) => (
                        <div 
                          key={order.id} 
                          className="bg-sade-light border border-sade-gold/15 rounded-2xl p-5 shadow-sm space-y-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sade-gold/10 pb-4">
                            <div>
                              <span className="text-[9px] text-sade-gray font-mono block">ID Pesanan</span>
                              <span className="text-xs font-mono font-bold text-sade-dark">#{order.id}</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-sade-gray block text-right">Penerima</span>
                              <span className="text-xs font-bold text-sade-dark mt-0.5 block">{order.recipientName} ({order.phone})</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-sade-gray block text-right">Tagihan</span>
                              <span className="price-mono text-xs font-bold text-sade-terracotta mt-0.5 block">Rp {order.total.toLocaleString()}</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-sade-gray block text-right">Status Faktur</span>
                              <div className="mt-1">
                                {order.status === "PENDING_PAYMENT" && (
                                  <span className="bg-amber-100 text-amber-800 text-[10px] px-2.5 py-0.5 rounded-full font-bold border border-amber-200">
                                    MENUNGGU
                                  </span>
                                )}
                                {order.status === "AWAITING_VERIFICATION" && (
                                  <span className="bg-blue-100 text-blue-800 text-[10px] px-2.5 py-0.5 rounded-full font-bold border border-blue-200 animate-pulse">
                                    PERLU VERIFIKASI
                                  </span>
                                )}
                                {order.status === "PAID" && (
                                  <span className="bg-green-100 text-green-800 text-[10px] px-2.5 py-0.5 rounded-full font-bold border border-green-200">
                                    LUNAS (SIAP KIRIM)
                                  </span>
                                )}
                                {order.status === "SHIPPED" && (
                                  <span className="bg-purple-100 text-purple-800 text-[10px] px-2.5 py-0.5 rounded-full font-bold border border-purple-200">
                                    DIKIRIM ({order.trackingNumber})
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Payment Receipt Image block */}
                          {order.paymentProof ? (
                            <div className="flex gap-4 items-center bg-sade-cream/20 p-4 rounded-xl border border-sade-gold/10">
                              <div className="relative w-20 h-20 bg-sade-dark rounded-lg overflow-hidden border border-sade-gold/25 group flex-shrink-0">
                                <img src={order.paymentProof} alt="Bukti pembayaran" className="w-full h-full object-cover" />
                                <button 
                                  onClick={() => setZoomImg(order.paymentProof || null)}
                                  className="absolute inset-0 bg-sade-dark/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-sade-cream transition-opacity"
                                  id={`zoom-btn-${order.id}`}
                                >
                                  <ZoomIn className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="flex-1 space-y-2">
                                <p className="text-xs font-semibold text-sade-dark">Bukti transfer yang diunggah oleh pembeli.</p>
                                
                                <div className="flex gap-2">
                                  {order.status === "AWAITING_VERIFICATION" && (
                                    <>
                                      <button 
                                        onClick={() => handleApproveOrder(order.id)}
                                        className="bg-green-600 hover:bg-green-700 text-white text-[10px] px-4 py-1.5 rounded-lg uppercase tracking-wide font-bold flex items-center gap-1 shadow-sm"
                                        id={`approve-order-btn-${order.id}`}
                                      >
                                        <Check className="w-3.5 h-3.5" /> Setujui
                                      </button>
                                      <button 
                                        onClick={() => setRejectId(order.id)}
                                        className="bg-sade-terracotta hover:bg-red-700 text-white text-[10px] px-4 py-1.5 rounded-lg uppercase tracking-wide font-bold flex items-center gap-1 shadow-sm"
                                        id={`reject-order-btn-${order.id}`}
                                      >
                                        <X className="w-3.5 h-3.5" /> Tolak
                                      </button>
                                    </>
                                  )}

                                  {order.status === "PAID" && (
                                    <button 
                                      onClick={() => setShipId(order.id)}
                                      className="bg-sade-dark hover:bg-sade-gold hover:text-sade-dark text-sade-cream text-[10px] px-4 py-1.5 rounded-lg uppercase tracking-wide font-bold flex items-center gap-1 shadow-sm"
                                      id={`ship-order-btn-${order.id}`}
                                    >
                                      <Truck className="w-3.5 h-3.5" /> Input Resi Pengiriman
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <p className="text-[10px] text-sade-gray italic">Belum ada bukti pembayaran yang diunggah oleh pembeli.</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* 3. TAB: PRODUCT CRUD */}
                {activeTab === "products" && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="space-y-6"
                    key="tab-products"
                  >
                    <div className="flex justify-between items-center border-b border-sade-gold/10 pb-3">
                      <h2 className="font-serif text-lg font-bold text-sade-dark">Manajemen Katalog Tenun Tradisional</h2>
                      <button 
                        onClick={() => {
                          resetProductForm();
                          setEditingProduct(null);
                          setShowProductForm(true);
                        }}
                        className="bg-sade-gold hover:bg-sade-gold/90 text-sade-dark text-xs uppercase tracking-wider font-bold py-2.5 px-4 rounded-xl flex items-center gap-1.5 shadow-sm"
                        id="add-product-crud-trigger"
                      >
                        <Plus className="w-4 h-4" /> Tambah Mahakarya
                      </button>
                    </div>

                    {/* Product List */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {products.map((p) => (
                        <div key={p.id} className="bg-sade-light border border-sade-gold/15 rounded-2xl p-4 shadow-sm flex gap-4 items-center justify-between">
                          <div className="flex gap-3 items-center">
                            <div className="w-14 h-14 bg-sade-dark rounded-xl overflow-hidden flex-shrink-0">
                              <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <h4 className="font-serif text-xs font-bold text-sade-dark">{p.name}</h4>
                              <p className="text-[9px] text-sade-gold font-mono mt-0.5">{p.categoryName}</p>
                              <p className="text-[10px] text-sade-gray font-semibold mt-1">Harga: Rp {p.price.toLocaleString()}</p>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button 
                              onClick={() => handleEditProductClick(p)}
                              className="p-2 bg-sade-cream/20 text-sade-dark hover:text-sade-gold border border-sade-gold/15 rounded-lg"
                              aria-label="Edit item"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-2 bg-sade-terracotta/10 text-sade-terracotta border border-sade-terracotta/15 rounded-lg"
                              aria-label="Delete item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* 4. TAB: STORE SETTINGS */}
                {activeTab === "settings" && settingsForm && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="space-y-6"
                    key="tab-settings"
                  >
                    <h2 className="font-serif text-lg font-bold text-sade-dark">Edit Kontak Koperasi & Rekening Bank</h2>

                    <form onSubmit={handleSettingsSubmit} className="space-y-5 bg-sade-light border border-sade-gold/15 p-6 rounded-2xl shadow-sm" id="store-settings-edit-form">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Nomor WhatsApp *</label>
                          <input
                            type="text"
                            required
                            value={settingsForm.whatsappNumber}
                            onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                            className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Email Dukungan *</label>
                          <input
                            type="email"
                            required
                            value={settingsForm.supportEmail}
                            onChange={(e) => setSettingsForm({ ...settingsForm, supportEmail: e.target.value })}
                            className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Detail Alamat Kantor Pusat Koperasi *</label>
                        <input
                          type="text"
                          required
                          value={settingsForm.addressDetails}
                          onChange={(e) => setSettingsForm({ ...settingsForm, addressDetails: e.target.value })}
                          className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 bg-sade-gold hover:bg-sade-gold/90 text-sade-dark uppercase tracking-widest font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
                        id="save-settings-btn"
                      >
                        Simpan Pengaturan Toko
                        <Save className="w-4 h-4" />
                      </button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </main>
        </div>
      </div>

      {/* --- REJECT MODAL --- */}
      <AnimatePresence>
        {rejectId && (
          <div className="fixed inset-0 z-50 bg-sade-dark/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-sade-light border border-sade-gold/25 p-6 rounded-2xl max-w-md w-full shadow-2xl space-y-4"
              id="rejection-modal-box"
            >
              <h3 className="font-serif text-base font-bold text-sade-dark">Masukkan Alasan Penolakan</h3>
              <form onSubmit={handleRejectOrder} className="space-y-4">
                <textarea
                  required
                  rows={4}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="contoh: Gambar bukti transfer buram atau nominal tidak sesuai..."
                  className="w-full bg-sade-cream/20 border border-sade-gold/25 rounded-lg p-3 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                />
                <div className="flex gap-3 justify-end text-xs font-bold uppercase tracking-wider">
                  <button 
                    type="button" 
                    onClick={() => setRejectId(null)}
                    className="px-4 py-2 border border-sade-gold/20 text-sade-dark hover:bg-sade-cream rounded-lg"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit" 
                    className="px-4 py-2 bg-sade-terracotta text-white rounded-lg"
                    id="confirm-rejection-btn"
                  >
                    Kirim Penolakan
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- SHIPPING CODE INPUT MODAL --- */}
      <AnimatePresence>
        {shipId && (
          <div className="fixed inset-0 z-50 bg-sade-dark/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-sade-light border border-sade-gold/25 p-6 rounded-2xl max-w-md w-full shadow-2xl space-y-4"
              id="shipping-modal-box"
            >
              <h3 className="font-serif text-base font-bold text-sade-dark">Masukkan Kode Resi Kurir</h3>
              <form onSubmit={handleShipOrder} className="space-y-4">
                <input
                  type="text"
                  required
                  value={trackingNo}
                  onChange={(e) => setTrackingNo(e.target.value.toUpperCase().trim())}
                  placeholder="contoh: JNE1009867543"
                  className="w-full bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                />
                <div className="flex gap-3 justify-end text-xs font-bold uppercase tracking-wider">
                  <button 
                    type="button" 
                    onClick={() => setShipId(null)}
                    className="px-4 py-2 border border-sade-gold/20 text-sade-dark hover:bg-sade-cream rounded-lg"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit" 
                    className="px-4 py-2 bg-sade-dark text-sade-cream rounded-lg"
                    id="confirm-shipping-btn"
                  >
                    Tandai Dikirim
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- IMAGE ZOOM MODAL LIGHTBOX --- */}
      <AnimatePresence>
        {zoomImg && (
          <div 
            onClick={() => setZoomImg(null)}
            className="fixed inset-0 z-50 bg-sade-dark/95 backdrop-blur-sm flex items-center justify-center p-4"
            id="image-zoom-lightbox"
          >
            <div className="relative max-w-3xl max-h-[90vh] rounded-2xl overflow-hidden border border-sade-gold/30">
              <img src={zoomImg} alt="Receipt Zoomed" className="w-auto h-auto max-w-full max-h-[85vh] object-contain" />
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* --- ADD/EDIT PRODUCT CRU MODAL PANEL --- */}
      <AnimatePresence>
        {showProductForm && (
          <div className="fixed inset-0 z-50 bg-sade-dark/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-sade-light border border-sade-gold/25 rounded-2xl p-6 max-w-2xl w-full shadow-2xl space-y-4 my-8"
              id="product-crud-form-modal"
            >
              <div className="flex justify-between items-center border-b border-sade-gold/10 pb-2">
                <h3 className="font-serif text-base font-bold text-sade-dark">
                  {editingProduct ? "Edit Detail Mahakarya" : "Catat Mahakarya Baru"}
                </h3>
                <button onClick={() => setShowProductForm(false)} className="text-sade-gray hover:text-sade-dark">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleProductSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Nama Mahakarya *</label>
                    <input 
                      type="text" required
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      placeholder="contoh: Songket Subahnale Indigo"
                      className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Kategori Tenunan *</label>
                    <select
                      value={productForm.categoryId}
                      onChange={(e) => {
                        const options: Record<string, string> = {
                          cat_songket: "Songket Subahnale",
                          cat_ikat: "Ikat Keker",
                          cat_sarung: "Sarung Adat Sasak",
                          cat_selendang: "Selendang & Syal",
                          cat_tas: "Tas Kerajinan",
                          cat_aksesoris: "Set Aksesoris Tradisional"
                        };
                        setProductForm({ 
                          ...productForm, 
                          categoryId: e.target.value,
                          categoryName: options[e.target.value]
                        });
                      }}
                      className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                    >
                      <option value="cat_songket">Songket Subahnale</option>
                      <option value="cat_ikat">Ikat Keker</option>
                      <option value="cat_sarung">Sarung Adat Sasak</option>
                      <option value="cat_selendang">Selendang & Syal</option>
                      <option value="cat_tas">Tas Kerajinan</option>
                      <option value="cat_aksesoris">Set Aksesoris Tradisional</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Harga Dasar (IDR) *</label>
                    <input 
                      type="number" required
                      value={productForm.price || ""}
                      onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                      placeholder="1200000"
                      className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Diskon Subsidi (%)</label>
                    <input 
                      type="number" max={100}
                      value={productForm.discount}
                      onChange={(e) => setProductForm({ ...productForm, discount: Number(e.target.value) })}
                      placeholder="10"
                      className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Stok Tenun *</label>
                    <input 
                      type="number" required
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                      placeholder="5"
                      className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Hari Pembuatan *</label>
                    <input 
                      type="number" required
                      value={productForm.daysToWeave}
                      onChange={(e) => setProductForm({ ...productForm, daysToWeave: Number(e.target.value) })}
                      placeholder="25"
                      className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Nama Perempuan Penenun *</label>
                    <input 
                      type="text" required
                      value={productForm.artisanName}
                      onChange={(e) => setProductForm({ ...productForm, artisanName: e.target.value })}
                      placeholder="contoh: Ibu Inaq Aminah"
                      className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Tautan Gambar Aset *</label>
                    <input 
                      type="text" required
                      value={productForm.images[0]}
                      onChange={(e) => setProductForm({ ...productForm, images: [e.target.value] })}
                      placeholder="https://images.unsplash.com/..."
                      className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Deskripsi Utama *</label>
                  <textarea 
                    required rows={3}
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    placeholder="Spesifikasi tenunan, pewarna organik, detail bahan..."
                    className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg p-3 text-xs text-sade-dark focus:border-sade-gold focus:outline-none resize-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Kisah Motif Budaya & Makna Filosofis *</label>
                  <textarea 
                    required rows={3}
                    value={productForm.motifStory}
                    onChange={(e) => setProductForm({ ...productForm, motifStory: e.target.value })}
                    placeholder="Signifikansi filosofis simbol, makna spiritual dalam budaya Sasak..."
                    className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg p-3 text-xs text-sade-dark focus:border-sade-gold focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-sade-dark hover:bg-sade-gold hover:text-sade-dark text-sade-cream uppercase tracking-widest font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2"
                  id="submit-product-crud-btn"
                >
                  Simpan Kain ke Katalog
                  <Save className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};
