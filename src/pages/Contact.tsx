/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import axios from "axios";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { InteractiveMap } from "../components/InteractiveMap.tsx";
import { motion } from "motion/react";
import { Phone, Mail, MapPin, Send, CheckCircle2 } from "lucide-react";
import { WebsiteSettings } from "../types.ts";

export const Contact: React.FC = () => {
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axios.get("/api/settings")
      .then(res => setSettings(res.data))
      .catch(err => console.error("Error loading settings on Contact page:", err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;

    setSubmitting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      setSent(true);
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      console.error("Error submitting contact form:", err);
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
      id="contact-page"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.25em] text-sade-gold font-bold font-sans">Hubungi Kami</span>
          <h1 className="text-4xl font-serif text-sade-dark font-bold mt-2">Terhubung dengan Sade</h1>
          <p className="text-xs text-sade-gray mt-3 leading-relaxed">
            Punya pertanyaan mengenai motif tenun tertentu, ukuran kustom, pesanan grosir, atau ingin menjadwalkan kunjungan wisata? Hubungan kemitraan komunitas kami siap membantu Anda.
          </p>
          <SadeMotifDivider />
        </div>

        {/* Info & Form Rows */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20" id="contact-grids">
          {/* Column Left: Contact Details */}
          <div className="lg:col-span-5 space-y-8" id="contact-details-panel">
            <div className="bg-sade-dark text-sade-cream p-8 rounded-2xl border border-sade-gold/20 relative overflow-hidden shadow-md">
              <div className="absolute inset-0 bg-sade-pattern opacity-5" />
              <div className="relative z-10 space-y-6">
                <h3 className="font-serif text-xl font-bold text-sade-gold">Pusat Komunitas Penenun Sade</h3>
                <p className="text-xs text-sade-cream/70 leading-relaxed text-justify">
                  Para penenun dan pengrajin Sade bekerja setiap hari di pendopo tenun terbuka kami. Untuk pesan langsung, pesanan kustom, atau bantuan mendesak, hubungi koordinator administrasi kami:
                </p>

                <div className="space-y-4 pt-4 border-t border-sade-gold/20">
                  <div className="flex items-start gap-3.5 text-xs text-sade-cream/90 font-medium">
                    <MapPin className="w-5 h-5 text-sade-gold flex-shrink-0 mt-0.5" />
                    <span>{settings?.addressDetails || "Desa Wisata Sade, Rembitan, Pujut, Lombok Tengah, NTB 83573"}</span>
                  </div>

                  <div className="flex items-center gap-3.5 text-xs text-sade-cream/90 font-medium">
                    <Phone className="w-5 h-5 text-sade-gold flex-shrink-0" />
                    <a 
                      href={`https://wa.me/${settings?.whatsappNumber?.replace(/[^0-9]/g, "")}`}
                      target="_blank" 
                      rel="noreferrer" 
                      className="hover:text-sade-gold transition-colors text-sade-gold font-bold font-mono text-sm"
                    >
                      {settings?.whatsappNumber || "+62 812-3456-7890"}
                    </a>
                  </div>

                  <div className="flex items-center gap-3.5 text-xs text-sade-cream/90 font-medium">
                    <Mail className="w-5 h-5 text-sade-gold flex-shrink-0" />
                    <a href={`mailto:${settings?.supportEmail}`} className="hover:text-sade-gold transition-colors">
                      {settings?.supportEmail || "support@tenunsade.com"}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Maps */}
            <InteractiveMap height="h-[280px]" />
          </div>

          {/* Column Right: Form */}
          <div className="lg:col-span-7 bg-sade-light border border-sade-gold/15 p-8 rounded-2xl shadow-sm" id="contact-form-panel">
            <h3 className="font-serif text-2xl font-bold text-sade-dark mb-6">Kirim Pesan</h3>
            
            {sent ? (
              <div className="bg-sade-gold/10 border border-sade-gold/30 rounded-xl p-6 text-center space-y-3" id="contact-success-box">
                <CheckCircle2 className="w-12 h-12 text-sade-gold mx-auto" />
                <h4 className="font-serif text-lg font-bold text-sade-dark">Pesan Berhasil Dikirim</h4>
                <p className="text-xs text-sade-gray leading-relaxed max-w-md mx-auto">
                  Terima kasih telah menghubungi kami. Perwakilan Komunitas Tenun Sade akan menanggapi pesan Anda ke alamat email yang terdaftar dalam waktu 24 jam.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="mt-4 px-5 py-2 bg-sade-dark text-sade-cream text-xs uppercase tracking-wider rounded-md hover:bg-sade-earth transition-colors"
                >
                  Kirim Pesan Lain
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" id="contact-input-form">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Nama Anda *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="contoh: John Doe"
                      className="bg-sade-cream/20 border border-sade-gold/20 rounded-lg px-4 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Alamat Email *</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="contoh: john@example.com"
                      className="bg-sade-cream/20 border border-sade-gold/20 rounded-lg px-4 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Subjek</label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="contoh: Pesanan Tenun Kustom"
                    className="bg-sade-cream/20 border border-sade-gold/20 rounded-lg px-4 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Pesan Anda *</label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Bagaimana kami dapat membantu Anda terkait kebudayaan tenun Sade atau pemesanan?"
                    className="bg-sade-cream/20 border border-sade-gold/20 rounded-lg px-4 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-sade-gold hover:bg-sade-gold/90 text-sade-dark uppercase tracking-widest font-bold text-xs rounded-lg shadow-md hover:shadow-lg transition-all"
                  id="submit-contact-button"
                >
                  {submitting ? "Mengirim..." : "Kirim Pesan"}
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
