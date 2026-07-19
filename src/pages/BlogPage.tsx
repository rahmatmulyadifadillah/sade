/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import axios from "axios";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { motion, AnimatePresence } from "motion/react";
import { Calendar, User, Clock, ChevronLeft, BookOpen } from "lucide-react";
import { BlogPost } from "../types.ts";

export const BlogPage: React.FC = () => {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);

  useEffect(() => {
    axios.get("/api/blogs")
      .then(res => setBlogs(res.data))
      .catch(err => console.error("Error loading blogs:", err));
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-sade-fabric/30 min-h-screen py-12"
      id="blog-page"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          {!selectedBlog ? (
            // --- BLOG LIST ---
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              id="blog-list-view"
            >
              {/* Header */}
              <div className="text-center max-w-2xl mx-auto mb-16">
                <span className="text-xs uppercase tracking-[0.25em] text-sade-gold font-bold font-sans">Kabar Desa Sade</span>
                <h1 className="text-4xl font-serif text-sade-dark font-bold mt-2">Artikel Budaya & Tradisi</h1>
                <p className="text-xs text-sade-gray mt-3 leading-relaxed">
                  Telusuri mendalam sejarah tenun Sasak, makna filosofis motif geometris kuno, proses fermentasi warna alami, serta kalender upacara adat Desa Sade.
                </p>
                <SadeMotifDivider />
              </div>

              {/* Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10" id="blog-grid">
                {blogs.map((blog) => (
                  <article 
                    key={blog.id} 
                    className="bg-sade-light rounded-2xl overflow-hidden border border-sade-gold/15 shadow-sm group flex flex-col h-full"
                  >
                    <div className="relative overflow-hidden h-64 bg-sade-dark">
                      <img 
                        src={blog.imageUrl} 
                        alt={blog.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-4 left-4 bg-sade-dark/85 text-sade-gold text-[10px] uppercase font-mono tracking-wider px-3 py-1 rounded-md border border-sade-gold/25">
                        {blog.category}
                      </span>
                    </div>

                    <div className="p-6 flex flex-col flex-grow">
                      {/* Meta */}
                      <div className="flex items-center gap-4 text-[10px] text-sade-gray/80 font-mono mb-3">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(blog.createdAt).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {blog.readTime}</span>
                      </div>

                      <h2 className="font-serif text-xl font-bold text-sade-dark hover:text-sade-gold transition-colors leading-tight">
                        {blog.title}
                      </h2>
                      <p className="text-xs text-sade-gray mt-3 leading-relaxed text-justify flex-grow">
                        {blog.summary}
                      </p>

                      <button
                        onClick={() => setSelectedBlog(blog)}
                        className="mt-6 flex items-center gap-1.5 text-xs text-sade-gold font-bold uppercase tracking-wider hover:text-sade-earth transition-colors w-fit"
                        id={`read-blog-btn-${blog.id}`}
                      >
                        <BookOpen className="w-4 h-4" />
                        Baca Selengkapnya
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </motion.div>
          ) : (
            // --- SINGLE BLOG READER ---
            <motion.div
              key="reader"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-3xl mx-auto bg-sade-light border border-sade-gold/15 rounded-3xl overflow-hidden p-6 md:p-10 shadow-lg"
              id="blog-reader-view"
            >
              {/* Back button */}
              <button
                onClick={() => setSelectedBlog(null)}
                className="flex items-center gap-2 text-xs font-semibold text-sade-dark hover:text-sade-gold uppercase tracking-wider mb-8 border border-sade-gold/25 bg-sade-cream/20 px-4 py-2 rounded-lg transition-colors"
                id="back-to-blogs-btn"
              >
                <ChevronLeft className="w-4 h-4" />
                Kembali ke Artikel
              </button>

              {/* Cover Image */}
              <div className="h-96 w-full rounded-2xl overflow-hidden bg-sade-dark mb-8">
                <img 
                  src={selectedBlog.imageUrl} 
                  alt={selectedBlog.title} 
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Title & Meta */}
              <div className="mb-8">
                <span className="text-[10px] font-mono tracking-widest text-sade-gold uppercase font-bold bg-sade-cream px-3 py-1.5 rounded-md border border-sade-gold/15">
                  {selectedBlog.category}
                </span>
                <h1 className="text-3xl md:text-4xl font-serif text-sade-dark font-bold mt-4 leading-tight">
                  {selectedBlog.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-6 mt-4 text-[11px] text-sade-gray/90 font-mono border-y border-sade-gold/10 py-3">
                  <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-sade-gold" /> Ditulis oleh {selectedBlog.author}</span>
                  <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-sade-gold" /> {new Date(selectedBlog.createdAt).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-sade-gold" /> {selectedBlog.readTime}</span>
                </div>
              </div>

              {/* Body Content */}
              <div className="prose prose-sade text-sm md:text-base text-sade-dark/90 leading-relaxed text-justify space-y-6">
                {selectedBlog.content.split("\n\n").map((para, pIdx) => (
                  <p key={pIdx}>{para}</p>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
