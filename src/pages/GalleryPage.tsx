/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import axios from "axios";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { motion, AnimatePresence } from "motion/react";
import { Play, Image, Camera, Film, ExternalLink } from "lucide-react";
import { GalleryItem } from "../types.ts";

export const GalleryPage: React.FC = () => {
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [filter, setFilter] = useState<"all" | "photo" | "video">("all");
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  useEffect(() => {
    axios.get("/api/gallery")
      .then(res => setGallery(res.data))
      .catch(err => console.error("Error loading gallery:", err));
  }, []);

  const filteredItems = gallery.filter(item => {
    if (filter === "all") return true;
    return item.type === filter;
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-sade-fabric/30 min-h-screen py-12"
      id="gallery-page"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs uppercase tracking-[0.25em] text-sade-gold font-bold font-sans">Arsip Visual</span>
          <h1 className="text-4xl font-serif text-sade-dark font-bold mt-2">Galeri Kegiatan Desa Sade</h1>
          <p className="text-xs text-sade-gray mt-3 leading-relaxed">
            Jendela visual menuju Desa Adat Sade. Jelajahi aktivitas penenun aktif kami, gentong fermentasi warna alami, serta upacara adat luhur Sasak dalam dokumentasi foto dan video kisah.
          </p>
          <SadeMotifDivider />
        </div>

        {/* Tab Filter */}
        <div className="flex justify-center gap-4 mb-12" id="gallery-filters">
          {[
            { id: "all", label: "Semua Media", icon: <Image className="w-4 h-4" /> },
            { id: "photo", label: "Foto", icon: <Camera className="w-4 h-4" /> },
            { id: "video", label: "Video", icon: <Film className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-2 text-xs font-semibold uppercase tracking-wider rounded-full border transition-all duration-300 ${
                filter === tab.id
                  ? "bg-sade-dark text-sade-cream border-sade-dark shadow-md"
                  : "bg-sade-light text-sade-dark border-sade-gold/25 hover:border-sade-gold hover:bg-sade-cream"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Media Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" id="gallery-grid">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
                key={item.id}
                className="luxury-card rounded-2xl overflow-hidden group border border-sade-gold/15"
              >
                <div className="relative overflow-hidden h-64 bg-sade-dark flex items-center justify-center">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {item.type === "video" && (
                    <button 
                      onClick={() => setActiveVideo(item.videoUrl || "https://www.youtube.com/embed/dQw4w9WgXcQ")}
                      className="absolute inset-0 m-auto w-12 h-12 bg-sade-gold text-sade-dark rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all"
                      id={`play-video-${item.id}`}
                    >
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </button>
                  )}
                </div>
                
                <div className="p-5">
                  <span className="text-[9px] font-mono uppercase tracking-widest text-sade-gold font-bold">
                    {item.type === "video" ? "Kisah Video" : "Dokumentasi Foto"}
                  </span>
                  <h3 className="font-serif text-base font-bold text-sade-dark mt-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-sade-gray/90 mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Video Lightbox Modal */}
        <AnimatePresence>
          {activeVideo && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveVideo(null)}
              className="fixed inset-0 z-50 bg-sade-dark/95 flex items-center justify-center p-4 backdrop-blur-sm"
              id="gallery-video-lightbox"
            >
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                onClick={(e) => e.stopPropagation()}
                className="relative bg-sade-dark border border-sade-gold/30 rounded-2xl overflow-hidden w-full max-w-4xl shadow-2xl"
              >
                <button 
                  onClick={() => setActiveVideo(null)}
                  className="absolute -top-12 right-0 text-sade-cream hover:text-sade-gold text-xs uppercase font-mono tracking-widest flex items-center gap-1"
                  id="close-lightbox-button"
                >
                  Tutup [X]
                </button>
                <div className="relative aspect-video w-full bg-black">
                  <iframe
                    src={activeVideo}
                    title="Sade Video Player"
                    className="absolute inset-0 w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
