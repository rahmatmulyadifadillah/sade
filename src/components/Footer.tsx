/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Phone, Mail, MapPin, Instagram, Facebook, Globe, ShieldCheck } from "lucide-react";
import { WebsiteSettings } from "../types.ts";

export const Footer: React.FC = () => {
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);

  useEffect(() => {
    axios.get("/api/settings")
      .then(res => setSettings(res.data))
      .catch(err => console.error("Error loading settings in footer:", err));
  }, []);

  return (
    <footer className="bg-sade-dark text-sade-cream pt-16 pb-8 border-t border-sade-gold/20" id="sade-main-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12" id="footer-grids">
          
          {/* Column 1: Brand Story */}
          <div className="flex flex-col space-y-4" id="footer-col-story">
            <span className="font-serif text-lg tracking-widest text-sade-gold uppercase font-bold leading-none">
              TENUN DESA SADE
            </span>
            <span className="font-sans text-[9px] tracking-[0.25em] text-sade-beige uppercase font-light">
              Warisan Budaya Lombok
            </span>
            <p className="text-xs text-sade-cream/70 leading-relaxed mt-2 text-justify">
              Terletak di jantung Lombok Tengah, Desa Wisata Sade telah melestarikan teknik tenun leluhur Sasak asli secara turun-temurun selama lima belas generasi. Setiap helai kain tenun ditenun dengan tangan secara manual menggunakan alat tradisional, merepresentasikan dedikasi berminggu-minggu para pengrajin, benang katun pilihan dengan pewarna alami lokal, dan cerita luhur bernilai seni tinggi.
            </p>
            <div className="flex items-center gap-3 pt-3 text-sade-gold/80">
              <a href="https://instagram.com/tenun_desasade" target="_blank" rel="noreferrer" className="hover:text-sade-gold transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-sade-gold transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-sade-gold transition-colors">
                <Globe className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="flex flex-col space-y-4" id="footer-col-links">
            <h3 className="font-serif text-sm tracking-widest text-sade-gold uppercase font-bold">
              Jelajahi Sade
            </h3>
            <ul className="space-y-2 text-xs text-sade-cream/80 font-medium">
              <li>
                <Link to="/" className="hover:text-sade-gold transition-colors">Beranda</Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-sade-gold transition-colors">Koleksi Tenun</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-sade-gold transition-colors">Pengrajin & Sejarah</Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-sade-gold transition-colors">Galeri Foto & Video</Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-sade-gold transition-colors">Artikel Budaya</Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-sade-gold transition-colors">Tanya Jawab (FAQ)</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Categories Link */}
          <div className="flex flex-col space-y-4" id="footer-col-categories">
            <h3 className="font-serif text-sm tracking-widest text-sade-gold uppercase font-bold">
              Koleksi
            </h3>
            <ul className="space-y-2 text-xs text-sade-cream/80 font-medium">
              <li>
                <Link to="/shop?category=cat_songket" className="hover:text-sade-gold transition-colors">Songket Subahnale</Link>
              </li>
              <li>
                <Link to="/shop?category=cat_ikat" className="hover:text-sade-gold transition-colors">Tenun Ikat Keker</Link>
              </li>
              <li>
                <Link to="/shop?category=cat_sarung" className="hover:text-sade-gold transition-colors">Sarung Adat Sasak</Link>
              </li>
              <li>
                <Link to="/shop?category=cat_selendang" className="hover:text-sade-gold transition-colors">Selendang & Syal Tenun</Link>
              </li>
              <li>
                <Link to="/shop?category=cat_tas" className="hover:text-sade-gold transition-colors">Tas Kerajinan</Link>
              </li>
              <li>
                <Link to="/shop?category=cat_aksesoris" className="hover:text-sade-gold transition-colors">Set Aksesoris Rajut</Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Information */}
          <div className="flex flex-col space-y-4" id="footer-col-contact">
            <h3 className="font-serif text-sm tracking-widest text-sade-gold uppercase font-bold">
              Sekretariat Komunitas
            </h3>
            <div className="space-y-3 text-xs text-sade-cream/80 leading-relaxed font-medium">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-sade-gold flex-shrink-0 mt-0.5" />
                <span>
                  {settings?.addressDetails || "Desa Wisata Sade, Rembitan, Pujut, Lombok Tengah, NTB 83573"}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-sade-gold flex-shrink-0" />
                <a 
                  href={`https://wa.me/${settings?.whatsappNumber?.replace(/[^0-9]/g, "")}`} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="hover:text-sade-gold transition-colors text-sade-gold font-bold"
                >
                  {settings?.whatsappNumber || "+62 812-3456-7890"} (WhatsApp)
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-sade-gold flex-shrink-0" />
                <a href={`mailto:${settings?.supportEmail}`} className="hover:text-sade-gold transition-colors">
                  {settings?.supportEmail || "bantuan@tenunsade.com"}
                </a>
              </div>
            </div>

            {/* Payment security assurance badge */}
            <div className="mt-4 p-2.5 bg-sade-earth/25 border border-sade-gold/20 rounded-lg flex items-center gap-2 text-[10px] text-sade-beige font-mono">
              <ShieldCheck className="w-4 h-4 text-sade-gold flex-shrink-0" />
              <span>Kerajinan Asli Desa Sade Terverifikasi</span>
            </div>
          </div>
        </div>

        {/* Section Divider */}
        <div className="sade-divider my-10" />

        {/* Bottom copyright and licensing info */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-sade-cream/50 font-mono" id="footer-copyright-row">
          <p>© 2026 Tenun Desa Sade Lombok Tengah. Hak Cipta Dilindungi Undang-Undang.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-sade-gold transition-colors">Kebijakan Privasi</a>
            <a href="#" className="hover:text-sade-gold transition-colors">Syarat & Ketentuan</a>
            <span className="text-sade-gold/40">Terverifikasi oleh Ketua Komunitas Rahmat Mulyadi Fadillah</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
