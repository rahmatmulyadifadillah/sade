/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.tsx";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { motion } from "motion/react";
import { 
  CreditCard, Copy, Upload, CheckCircle2, 
  Clock, AlertCircle, FileText, Image, RefreshCw
} from "lucide-react";
import { Order } from "../types.ts";

export const Payment: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, fetchNotifications } = useAuth();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Uploader states
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate(`/login?redirect=/payment/${id}`);
      return;
    }
    loadOrder();
  }, [id, user, navigate]);

  const loadOrder = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/orders/${id}`);
      setOrder(res.data);
    } catch (err: any) {
      console.error("Failed to load order:", err);
      setError(err.response?.data?.error || "Order not found.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAccount = () => {
    navigator.clipboard.writeText("0560867891");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selected);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !id) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("proof", file);

    try {
      await axios.post(`/api/orders/${id}/payment`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      // Refetch order details & refresh global notifications
      await loadOrder();
      await fetchNotifications();
    } catch (err: any) {
      console.error("Failed to upload proof:", err);
      setError(err.response?.data?.error || "Upload failed. Please check file format.");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-32 text-sade-gold gap-2" id="payment-loading">
        <RefreshCw className="w-8 h-8 animate-spin" />
        <span className="font-mono text-xs">Mengambil catatan pembayaran...</span>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="text-center py-32 max-w-md mx-auto space-y-4" id="payment-error">
        <AlertCircle className="w-12 h-12 text-sade-terracotta mx-auto" />
        <h3 className="font-serif text-lg font-bold text-sade-dark">Gagal Mengambil Faktur</h3>
        <p className="text-xs text-sade-gray">{error || "Catatan faktur tidak ditemukan."}</p>
        <Link to="/dashboard" className="px-5 py-2 bg-sade-dark text-sade-cream text-xs uppercase font-bold tracking-wider rounded-lg inline-block">
          Kembali ke Dasbor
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
      id="payment-instruction-page"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="text-center mb-12">
          <span className="text-xs uppercase tracking-[0.25em] text-sade-gold font-bold">Penyelesaian Aman</span>
          <h1 className="text-3xl md:text-4xl font-serif text-sade-dark font-bold mt-2">Penyelesaian Faktur Tenun</h1>
          <p className="text-xs text-sade-gray mt-2 font-mono">Ref Faktur: #{order.id}</p>
          <SadeMotifDivider />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start" id="payment-layout">
          {/* --- LEFT SIDE: BANK TRANSFER DETAILS --- */}
          <div className="md:col-span-7 space-y-6" id="payment-instructions-left">
            {/* Status Card */}
            <div className="bg-sade-light border border-sade-gold/15 p-6 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-serif text-sm font-bold text-sade-dark flex items-center gap-2">
                <FileText className="w-4.5 h-4.5 text-sade-gold" />
                Detail Status Faktur
              </h3>

              <div className="flex justify-between items-center text-xs border-b border-sade-gold/5 pb-3">
                <span className="text-sade-gray">Status Saat Ini</span>
                {order.status === "PENDING_PAYMENT" && (
                  <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-semibold flex items-center gap-1.5 border border-amber-200">
                    <Clock className="w-3.5 h-3.5" /> MENUNGGU PEMBAYARAN
                  </span>
                )}
                {order.status === "AWAITING_VERIFICATION" && (
                  <span className="bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full font-semibold flex items-center gap-1.5 border border-blue-200">
                    <Clock className="w-3.5 h-3.5 animate-pulse" /> MENUNGGU VERIFIKASI
                  </span>
                )}
                {["PAID", "SHIPPED", "DELIVERED"].includes(order.status) && (
                  <span className="bg-green-100 text-green-800 px-2.5 py-1 rounded-full font-semibold flex items-center gap-1.5 border border-green-200">
                    <CheckCircle2 className="w-3.5 h-3.5" /> FAKTUR TELAH DIBAYAR
                  </span>
                )}
              </div>

              {/* Total Due */}
              <div className="flex justify-between items-baseline pt-1">
                <span className="text-xs text-sade-dark font-semibold">Total Tagihan Faktur</span>
                <span className="price-mono text-xl text-sade-terracotta font-bold">
                  Rp {order.total.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Instruction Card */}
            {order.status === "PENDING_PAYMENT" && (
              <div className="bg-sade-dark text-sade-cream p-6 rounded-2xl border border-sade-gold/30 shadow-md relative overflow-hidden space-y-4">
                <div className="absolute inset-0 bg-sade-pattern opacity-5" />
                <div className="relative z-10 space-y-4">
                  <h3 className="font-serif text-base font-bold text-sade-gold flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Tujuan Pembayaran Resmi
                  </h3>

                  <p className="text-xs text-sade-cream/70 leading-relaxed text-justify">
                    Silakan lakukan transfer bank elektronik atau manual dengan nominal yang tepat ke rekening koperasi pusat Desa Sade di bawah ini:
                  </p>

                  <div className="p-4 bg-sade-cream/10 border border-sade-gold/25 rounded-xl space-y-3 font-sans text-xs">
                    <div className="flex justify-between">
                      <span className="text-sade-beige/65">Bank Koperasi</span>
                      <span className="font-bold text-sade-gold">BCA (Bank Central Asia)</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sade-beige/65">Nomor Rekening</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sade-gold text-sm select-all">0560867891</span>
                        <button 
                          onClick={handleCopyAccount}
                          className="p-1 bg-sade-cream/15 rounded hover:bg-sade-cream/25 text-sade-gold transition-colors"
                          aria-label="Salin Nomor Rekening"
                        >
                          {copied ? <span className="text-[9px] font-mono font-bold px-1">TERSALIN</span> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-sade-beige/65">Nama Pemilik Rekening</span>
                      <span className="font-bold text-sade-cream uppercase">Rahmat Mulyadi Fadillah</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* --- RIGHT SIDE: PAYMENT PROOF UPLOADER --- */}
          <div className="md:col-span-5" id="payment-uploader-right">
            <div className="bg-sade-light border border-sade-gold/15 p-6 rounded-2xl shadow-sm space-y-5">
              <h3 className="font-serif text-sm font-bold text-sade-dark pb-2 border-b border-sade-gold/10">
                Unggah Bukti Transaksi
              </h3>

              {order.status === "PENDING_PAYMENT" ? (
                <form onSubmit={handleUploadSubmit} className="space-y-4" id="payment-proof-uploader-form">
                  {/* Image Drag Zone */}
                  <div className="relative border-2 border-dashed border-sade-gold/25 bg-sade-cream/10 rounded-xl p-6 text-center hover:bg-sade-cream/20 transition-all flex flex-col items-center justify-center min-h-[220px]">
                    <input 
                      type="file"
                      accept="image/*"
                      required
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    
                    {preview ? (
                      <div className="relative w-full h-40 rounded-lg overflow-hidden border border-sade-gold/15">
                        <img src={preview} alt="Pratinjau bukti" className="w-full h-full object-cover" />
                        <span className="absolute bottom-2 right-2 bg-sade-dark/80 text-sade-gold text-[9px] font-mono px-2 py-1 rounded">
                          Gambar Dipilih
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-2 text-sade-gray">
                        <Upload className="w-10 h-10 text-sade-gold mx-auto" />
                        <p className="text-xs font-semibold text-sade-dark">Pilih file atau seret ke sini</p>
                        <p className="text-[10px] text-sade-gray/70">JPG, PNG, atau GIF hingga 5MB</p>
                      </div>
                    )}
                  </div>

                  {file && (
                    <button
                      type="submit"
                      disabled={uploading}
                      className="w-full py-3 bg-sade-gold hover:bg-sade-gold/90 text-sade-dark uppercase tracking-widest font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
                      id="upload-receipt-btn"
                    >
                      {uploading ? "Mengunggah bukti..." : "Kirim Bukti Pembayaran"}
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  )}
                </form>
              ) : (
                <div className="text-center p-6 bg-sade-cream/20 rounded-xl space-y-4 border border-sade-gold/10" id="receipt-submitted-box">
                  {order.paymentProof ? (
                    <div className="w-full h-48 rounded-xl overflow-hidden border border-sade-gold/15 bg-sade-dark">
                      <img src={order.paymentProof} alt="Bukti pembayaran terunggah" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <Image className="w-12 h-12 text-sade-gold mx-auto" />
                  )}
                  <h4 className="font-serif text-sm font-bold text-sade-dark">Proses Verifikasi Dimulai</h4>
                  <p className="text-xs text-sade-gray leading-relaxed text-justify">
                    Kami telah menyimpan bukti transfer Anda. Ketua koperasi <span className="font-semibold text-sade-dark">Rahmat Mulyadi Fadillah</span> telah diberitahu untuk memverifikasi kesesuaian mutasi bank dengan tagihan Rp {order.total.toLocaleString()} Anda. Kami akan memperbarui status Anda melalui panel notifikasi segera setelah disetujui.
                  </p>
                  <Link to="/dashboard" className="w-full block py-2.5 bg-sade-dark text-sade-cream hover:bg-sade-earth text-xs font-bold uppercase tracking-wider rounded-lg transition-colors text-center">
                    Ke Dasbor Saya
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
};
