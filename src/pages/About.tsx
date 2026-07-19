/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { motion } from "motion/react";
import { ShieldCheck, Calendar, Users, Award, HeartHandshake } from "lucide-react";

export const About: React.FC = () => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-sade-fabric/30 min-h-screen py-12"
      id="about-page"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-[0.25em] text-sade-gold font-bold font-sans">
            Lima Belas Generasi Menjaga Tradisi
          </span>
          <h1 className="text-4xl md:text-5xl font-serif text-sade-dark font-bold tracking-tight mt-3">
            Desa Wisata Tenun Adat Sade
          </h1>
          <p className="text-sm text-sade-gray mt-4 leading-relaxed">
            Melestarikan budaya kuno Sasak Lombok, kecerdasan arsitektur tradisional, dan seni tenun manual sejak awal abad ke-17.
          </p>
          <SadeMotifDivider />
        </div>

        {/* Feature Grid Banner */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-24" id="about-hero-grid">
          <div className="relative overflow-hidden rounded-2xl border border-sade-gold/20 shadow-lg group">
            <img 
              src="https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?auto=format&fit=crop&w=1200&q=80" 
              alt="Lumbung Tradisional Desa Sade" 
              className="w-full h-[450px] object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-sade-dark via-transparent to-transparent opacity-80" />
            <div className="absolute bottom-6 left-6 right-6 text-sade-cream">
              <span className="text-[10px] font-mono tracking-widest text-sade-gold uppercase">Lumbung Tradisional</span>
              <h3 className="font-serif text-lg font-bold mt-1">Bale Tani & Lumbung</h3>
              <p className="text-xs text-sade-cream/80 mt-1">Menjaga warisan struktur arsitektur Sasak yang berkelanjutan.</p>
            </div>
          </div>

          <div className="space-y-6" id="about-intro-text">
            <h2 className="font-serif text-2xl md:text-3xl text-sade-dark font-bold">
              Warisan Budaya Hidup di Lombok
            </h2>
            <p className="text-xs text-sade-gray leading-relaxed text-justify">
              Di perbukitan selatan Lombok Tengah, Desa Sade tegak berdiri sebagai perlindungan adat yang tak lekang oleh waktu. Selama lebih dari 15 generasi, masyarakat Sasak Sade secara sadar memilih untuk hidup berdampingan dengan alam tanpa material bangunan modern, merawat rumah bambu khas beratap jerami dan berlapis tanah liat (Bale).
            </p>
            <p className="text-xs text-sade-gray leading-relaxed text-justify">
              Salah satu adat paling legendaris di desa kami adalah perawatan lantainya. Lantai Bale di Sade terbuat dari campuran tanah liat padat, jerami, dan digosok menggunakan kotoran kerbau segar secara berkala. Teknik kuno ini membuat lantai sangat padat, sama sekali tidak berbau saat kering, sejuk untuk ditiduri, dan menjadi pengusir nyamuk alami—sebuah bukti kearifan ekologis leluhur kami.
            </p>

            {/* Micro Stats */}
            <div className="grid grid-cols-2 gap-6 pt-4">
              <div className="p-4 bg-sade-cream border border-sade-gold/20 rounded-xl flex items-start gap-3">
                <Calendar className="w-5 h-5 text-sade-gold mt-1 flex-shrink-0" />
                <div>
                  <h4 className="font-serif text-sm font-bold text-sade-dark">350+ Tahun</h4>
                  <p className="text-[10px] text-sade-gray">Warisan budaya tak terputus</p>
                </div>
              </div>
              <div className="p-4 bg-sade-cream border border-sade-gold/20 rounded-xl flex items-start gap-3">
                <Users className="w-5 h-5 text-sade-gold mt-1 flex-shrink-0" />
                <div>
                  <h4 className="font-serif text-sm font-bold text-sade-dark">150 Keluarga</h4>
                  <p className="text-[10px] text-sade-gray">Penenun & petani berdedikasi</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* The Sacred Rule of Weaving */}
        <div className="bg-sade-dark text-sade-cream rounded-3xl p-8 md:p-12 border border-sade-gold/35 relative overflow-hidden mb-24" id="about-sacred-weaving">
          <div className="absolute inset-0 bg-sade-pattern opacity-5" />
          <div className="relative z-10 max-w-3xl" id="about-sacred-content">
            <span className="text-[10px] font-mono tracking-widest text-sade-gold uppercase">Hukum Adat Sasak</span>
            <h2 className="font-serif text-2xl md:text-3xl text-sade-gold font-bold mt-2">
              Kewajiban Adat Menenun Sebelum Menikah
            </h2>
            <p className="text-xs text-sade-cream/80 leading-relaxed mt-4 text-justify">
              Di Sade, menenun bukan sekadar aktivitas harian; melainkan sebuah ritual pendewasaan yang sakral. Berdasarkan hukum adat suku Sasak, seorang wanita tidak diizinkan untuk melangsungkan pernikahan sebelum ia menguasai seni tenun manual (Sesek) dan berhasil membuat sehelai kain pernikahan yang sempurna.
            </p>
            <p className="text-xs text-sade-cream/80 leading-relaxed mt-3 text-justify">
              Aturan ini ada untuk memastikan bahwa setiap wanita memiliki fokus, ketangguhan mental, dan kemandirian ekonomi untuk menopang keluarganya. Saat pengantin wanita menikah, ia mempersembahkan kain tenunan tangannya kepada suaminya—sebuah janji simbolis akan kesabaran dirinya, serta mata rantai warisan suci yang kelak diturunkan kepada anak-anak perempuannya.
            </p>
            <div className="flex flex-wrap gap-4 pt-6 text-xs text-sade-gold font-mono">
              <span className="flex items-center gap-1.5"><Award className="w-4 h-4" /> 100% Benang Katun & Sutra Pilihan</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /> Pewarna Alami Organik Ramah Lingkungan</span>
              <span className="flex items-center gap-1.5"><HeartHandshake className="w-4 h-4" /> Dukungan Langsung Pengrajin (Fair-Trade)</span>
            </div>
          </div>
        </div>

        {/* Our Weaving Masters */}
        <div className="mb-12" id="about-weavers-section">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="font-serif text-2xl md:text-3xl text-sade-dark font-bold">
              Kenali Maestro Penenun Kami
            </h2>
            <p className="text-xs text-sade-gray mt-2 leading-relaxed">
              Setiap helai benang ditenun oleh tangan-tangan dengan dedikasi puluhan tahun demi menjaga warisan luhur lokal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="about-weavers-cards">
            {/* Master 1 */}
            <div className="luxury-card rounded-2xl p-6 flex flex-col items-center text-center">
              <img 
                src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80" 
                alt="Ibu Inaq Esah" 
                className="w-24 h-24 rounded-full object-cover border-2 border-sade-gold/30 mb-4"
              />
              <span className="text-[10px] text-sade-gold font-mono font-bold uppercase tracking-wider">Spesialis Songket</span>
              <h4 className="font-serif text-lg font-bold text-sade-dark mt-1">Ibu Inaq Esah</h4>
              <p className="text-xs text-sade-gray/90 mt-1">Pengalaman 38 Tahun</p>
              <p className="text-xs text-sade-gray/70 mt-3 leading-relaxed">
                Maestro yang paling dihormati di Sade. Penjaga motif suci benang emas Subahnale.
              </p>
            </div>

            {/* Master 2 */}
            <div className="luxury-card rounded-2xl p-6 flex flex-col items-center text-center">
              <img 
                src="https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=300&q=80" 
                alt="Ibu Inaq Aminah" 
                className="w-24 h-24 rounded-full object-cover border-2 border-sade-gold/30 mb-4"
              />
              <span className="text-[10px] text-sade-gold font-mono font-bold uppercase tracking-wider">Ahli Pewarna Alami</span>
              <h4 className="font-serif text-lg font-bold text-sade-dark mt-1">Ibu Inaq Aminah</h4>
              <p className="text-xs text-sade-gray/90 mt-1">Pengalaman 22 Tahun</p>
              <p className="text-xs text-sade-gray/70 mt-3 leading-relaxed">
                Ahli dalam memfermentasi warna biru Indigo organik dan merebus pigmen cokelat tanah dari kulit pohon mahoni.
              </p>
            </div>

            {/* Master 3 */}
            <div className="luxury-card rounded-2xl p-6 flex flex-col items-center text-center">
              <img 
                src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=300&q=80" 
                alt="Ibu Inaq Selimah" 
                className="w-24 h-24 rounded-full object-cover border-2 border-sade-gold/30 mb-4"
              />
              <span className="text-[10px] text-sade-gold font-mono font-bold uppercase tracking-wider">Penenun Ikat</span>
              <h4 className="font-serif text-lg font-bold text-sade-dark mt-1">Ibu Inaq Selimah</h4>
              <p className="text-xs text-sade-gray/90 mt-1">Pengalaman 15 Tahun</p>
              <p className="text-xs text-sade-gray/70 mt-3 leading-relaxed">
                Ahli dalam merajut motif geometris tradisional dan Serat Penginang kotak sirih.
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
