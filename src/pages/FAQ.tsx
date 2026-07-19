/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDown, ChevronUp, HelpCircle, Heart, ShieldCheck, Sprout } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

export const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FAQItem[] = [
    {
      category: "Perawatan Kain",
      question: "Bagaimana cara mencuci dan merawat kain tenun Sade buatan tangan?",
      answer: "Karena kain tenun Sade dibuat secara manual dengan serat katun/sutra alami dan diwarnai dengan ekstrak tanaman organik, kain ini memerlukan perawatan khusus. Cuci menggunakan tangan secara perlahan dalam air dingin dengan cairan buah lerak alami atau sampo bayi yang lembut. Jangan digosok kuat atau diperas. Bentangkan kain di tempat yang sejuk dan teduh terhindar dari sinar matahari langsung agar warna alaminya tetap cerah selama berpuluh-puluh tahun. Hindari mesin cuci dan laundry dry clean."
    },
    {
      category: "Pesanan Kustom",
      question: "Berapa lama pengerjaan pesanan kain tenun kustom?",
      answer: "Pengerjaan pesanan kustom bergantung pada tingkat kerumitan motif yang diminta. Tenun ikat standar atau sarung sederhana memakan waktu sekitar 2 sampai 3 minggu. Kain songket benang emas yang rumit (seperti motif Subahnale lengkap) sangat menuntut ketelitian tinggi dan dapat memakan waktu antara 1 hingga 3 bulan pengerjaan harian pada alat tenun. Kami akan memberikan kabar berkala mengenai perkembangannya kepada Anda."
    },
    {
      category: "Kesejahteraan Pengrajin",
      question: "Ke mana hasil penjualan dari pembelian saya disalurkan?",
      answer: "Kami beroperasi dengan model fair-trade 100% langsung ke pengrajin. Ketika Anda membeli dari platform ini, dana disalurkan langsung ke Koperasi Tenun Sade yang dikelola di bawah binaan tokoh masyarakat. Pendapatan tersebut digunakan untuk membayar penenun wanita yang membuat kain Anda, membiayai bahan pewarna organik, benang katun mentah, serta mendukung sekolah komunitas Sade yang mengajarkan seni tenun Sasak kepada generasi muda."
    },
    {
      category: "Pengiriman & Antaran",
      question: "Apakah Anda mengirim secara internasional dan apakah pengiriman diasuransikan?",
      answer: "Ya, kami mengirim ke seluruh dunia. Untuk pengiriman domestik, kami bermitra dengan JNE, J&T, SiCepat, dan POS Indonesia. Untuk pesanan internasional dikirim melalui DHL Express atau EMS. Semua pengiriman sepenuhnya diasuransikan dan memiliki nomor resi pelacakan. Paket Anda dikemas rapi dalam kotak anyaman daun pandan daur ulang, lengkap dengan sertifikat keaslian resmi yang ditandatangani oleh pengrajin."
    },
    {
      category: "Jaminan Keaslian",
      question: "Bagaimana cara memverifikasi bahwa kain yang saya beli adalah produk asli Sade?",
      answer: "Setiap pembelian dilengkapi dengan Sertifikat Keaslian fisik yang ditandatangani langsung oleh penenun. Sertifikat tersebut mencantumkan nama maestro penenun yang membuatnya, jumlah hari pengerjaan di atas alat tenun, asal-usul bahan pewarna alami yang digunakan, serta kisah makna motif tersebut. Platform ini adalah saluran e-commerce resmi Desa Wisata Sade, Lombok Tengah."
    }
  ];

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-sade-fabric/30 min-h-screen py-12"
      id="faq-page"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="text-xs uppercase tracking-[0.25em] text-sade-gold font-bold font-sans">Tanya Jawab</span>
          <h1 className="text-4xl font-serif text-sade-dark font-bold mt-2">Bantuan & Pelestarian</h1>
          <SadeMotifDivider />
        </div>

        {/* Highlight Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12" id="faq-highlights">
          <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-5 flex flex-col items-center text-center">
            <Sprout className="w-8 h-8 text-sade-gold mb-3" />
            <h4 className="font-serif text-sm font-bold text-sade-dark">100% Pewarna Alami</h4>
            <p className="text-[10px] text-sade-gray/90 mt-1">Bahan organik dari hutan lokal Lombok.</p>
          </div>
          <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-5 flex flex-col items-center text-center">
            <Heart className="w-8 h-8 text-sade-gold mb-3" />
            <h4 className="font-serif text-sm font-bold text-sade-dark">Berdampak Langsung</h4>
            <p className="text-[10px] text-sade-gray/90 mt-1">Mendukung ekonomi keluarga pengrajin Sade.</p>
          </div>
          <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-5 flex flex-col items-center text-center">
            <ShieldCheck className="w-8 h-8 text-sade-gold mb-3" />
            <h4 className="font-serif text-sm font-bold text-sade-dark">Jaminan Keaslian</h4>
            <p className="text-[10px] text-sade-gray/90 mt-1">Sertifikat resmi dari maestro penenun.</p>
          </div>
        </div>

        {/* Accordions */}
        <div className="space-y-4" id="faq-accordions">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div 
                key={idx} 
                className="bg-sade-light border border-sade-gold/15 rounded-2xl overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => toggleAccordion(idx)}
                  className="w-full flex items-center justify-between p-6 text-left hover:bg-sade-cream/40 transition-colors"
                  id={`faq-btn-${idx}`}
                >
                  <div className="flex items-start gap-3">
                    <HelpCircle className="w-5 h-5 text-sade-gold mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="text-[9px] font-mono text-sade-gold uppercase tracking-widest block font-bold">
                        {faq.category}
                      </span>
                      <span className="font-serif text-sm md:text-base font-bold text-sade-dark mt-1 block">
                        {faq.question}
                      </span>
                    </div>
                  </div>
                  <div>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-sade-gold" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-sade-gold" />
                    )}
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="border-t border-sade-gold/10"
                    >
                      <div className="p-6 bg-sade-cream/20 text-xs md:text-sm text-sade-gray leading-relaxed text-justify">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
