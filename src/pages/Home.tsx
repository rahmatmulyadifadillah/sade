/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.tsx";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { InteractiveMap } from "../components/InteractiveMap.tsx";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowRight, ShieldCheck, Heart, ShoppingBag, 
  Sparkles, Star, Tag, Award, Eye, Mail, X
} from "lucide-react";
import { Product } from "../types.ts";

export const Home: React.FC = () => {
  const { user, addToCart, addToWishlist, wishlist } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [activeTab, setActiveTab] = useState<"bestseller" | "newarrival" | "limited">("bestseller");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Load products
  useEffect(() => {
    axios.get("/api/products")
      .then(res => setProducts(res.data))
      .catch(err => console.error("Error loading products:", err));
  }, []);

  // Slider timing
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex(prev => (prev === 2 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const heroSlides = [
    {
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1600&q=80",
      tag: "Seni Tenun Sasak Tradisional",
      title: "Untaian Benang Leluhur",
      desc: "Setiap tenunan merepresentasikan kesabaran berminggu-minggu, pewarnaan alami organik, dan tradisi luhur lima belas generasi suku Sasak.",
      btnText: "Jelajahi Koleksi",
      link: "/shop"
    },
    {
      image: "https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?auto=format&fit=crop&w=1600&q=80",
      tag: "Eksklusif Kolektor Seni",
      title: "Songket Subahnale",
      desc: "Ditenun dengan benang emas premium dan pigmen alami tumbuhan. Simbol kesabaran tanpa batas dan kedalaman spiritual spiritualitas Sasak.",
      btnText: "Temukan Songket",
      link: "/shop?category=cat_songket"
    },
    {
      image: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=1600&q=80",
      tag: "100% Sutra & Katun Pilihan",
      title: "Selendang Tenun",
      desc: "Syal ringan nan elegan dengan motif geometris kotak sirih khas Sade. Sempurna untuk menyempurnakan penampilan busana harian Anda.",
      btnText: "Belanja Aksesoris",
      link: "/shop?category=cat_selendang"
    }
  ];

  const categories = [
    { id: "cat_songket", name: "Songket Subahnale", count: "3 Produk", icon: "✨", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80" },
    { id: "cat_ikat", name: "Ikat Keker", count: "3 Produk", icon: "💎", image: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=600&q=80" },
    { id: "cat_selendang", name: "Selendang & Syal", count: "2 Produk", icon: "🎗️", image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=600&q=80" },
    { id: "cat_tas", name: "Tas Kerajinan", count: "1 Produk", icon: "👜", image: "https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?auto=format&fit=crop&w=600&q=80" }
  ];

  const filteredProducts = products.filter(p => {
    if (activeTab === "bestseller") return p.isBestSeller;
    if (activeTab === "newarrival") return p.isNewArrival;
    return p.isLimitedEdition;
  }).slice(0, 4);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail("");
  };

  const isWishlisted = (id: string) => wishlist.some(item => item.productId === id);

  return (
    <div className="bg-sade-fabric/40 min-h-screen" id="home-page-container">
      {/* 1. Hero Banner Slider */}
      <div className="relative h-[650px] w-full overflow-hidden bg-sade-dark" id="hero-banner-slider">
        <AnimatePresence mode="wait">
          <motion.div
            key={heroIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 w-full h-full"
          >
            {/* Background Image */}
            <img 
              src={heroSlides[heroIndex].image} 
              alt={heroSlides[heroIndex].title} 
              className="w-full h-full object-cover opacity-45"
            />
            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-sade-dark via-sade-dark/70 to-transparent" />
            
            {/* Content Overlays */}
            <div className="absolute inset-0 flex items-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <div className="max-w-2xl space-y-6">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sade-gold/20 border border-sade-gold/30 text-xs font-semibold text-sade-gold tracking-wide">
                    <Sparkles className="w-3.5 h-3.5" />
                    {heroSlides[heroIndex].tag}
                  </span>
                  
                  <h1 className="text-4xl md:text-6xl font-serif font-bold text-sade-cream leading-tight">
                    {heroSlides[heroIndex].title}
                  </h1>
                  
                  <p className="text-sm md:text-base text-sade-cream/80 leading-relaxed font-light">
                    {heroSlides[heroIndex].desc}
                  </p>

                  <div className="flex flex-wrap gap-4 pt-4">
                    <Link 
                      to={heroSlides[heroIndex].link} 
                      className="px-6 py-3 bg-sade-gold hover:bg-sade-gold/90 text-sade-dark text-xs uppercase tracking-widest font-bold rounded-md shadow-lg transition-colors flex items-center gap-2"
                    >
                      {heroSlides[heroIndex].btnText}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link 
                      to="/about" 
                      className="px-6 py-3 border border-sade-gold/30 bg-sade-dark/40 text-sade-cream text-xs uppercase tracking-widest font-bold rounded-md hover:bg-sade-dark/80 transition-colors"
                    >
                      Kisah Budaya Kami
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Hero Slider Dots */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setHeroIndex(i)}
              className={`w-2.5 h-2.5 rounded-full border transition-all ${
                heroIndex === i ? "bg-sade-gold w-6 border-sade-gold" : "bg-transparent border-sade-cream/45"
              }`}
            />
          ))}
        </div>
      </div>

      {/* 2. Brand Value Callouts */}
      <div className="bg-sade-dark text-sade-cream border-y border-sade-gold/25 py-8" id="home-callouts">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="flex items-start gap-4">
              <Award className="w-6 h-6 text-sade-gold flex-shrink-0" />
              <div>
                <h4 className="font-serif text-sm font-bold text-sade-gold">15 Generasi Warisan</h4>
                <p className="text-[10px] text-sade-cream/70 mt-1 leading-relaxed">Teknik tenun Sasak asli dijaga berkelanjutan.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <ShieldCheck className="w-6 h-6 text-sade-gold flex-shrink-0" />
              <div>
                <h4 className="font-serif text-sm font-bold text-sade-gold">Asli & Terverifikasi</h4>
                <p className="text-[10px] text-sade-cream/70 mt-1 leading-relaxed">Setiap helai ditenun manual oleh perempuan pengrajin Sade.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Tag className="w-6 h-6 text-sade-gold flex-shrink-0" />
              <div>
                <h4 className="font-serif text-sm font-bold text-sade-gold">100% Dukungan Langsung</h4>
                <p className="text-[10px] text-sade-cream/70 mt-1 leading-relaxed">Hasil penjualan langsung disalurkan ke keluarga penenun di Sade.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Star className="w-6 h-6 text-sade-gold flex-shrink-0" />
              <div>
                <h4 className="font-serif text-sm font-bold text-sade-gold">Pewarna Alami Organik</h4>
                <p className="text-[10px] text-sade-cream/70 mt-1 leading-relaxed">Campuran fermentasi daun indigo, tanah liat, kulit mahoni, dan akar kayu.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. About Sade Snippet Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="home-about-section">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-mono font-bold uppercase text-sade-gold tracking-widest">Babad Sejarah Desa Sade</span>
            <h2 className="text-3xl md:text-4xl font-serif text-sade-dark font-bold leading-tight">
              Di Mana Setiap Motif Menceritakan Legenda Sasak
            </h2>
            <p className="text-xs text-sade-gray leading-relaxed text-justify">
              Desa Wisata Sade di Lombok Tengah menjaga adat istiadat Sasak paling murni. Di sini, menenun bukan sekadar mata pencaharian—tetapi merupakan kewajiban adat yang sakral. Seorang wanita tidak boleh menikah sebelum ia mahir menenun kain pernikahan yang rumit, menyatukan kesabaran, kesetiaan, dan harapannya ke dalam setiap persilangan benang.
            </p>
            <p className="text-xs text-sade-gray leading-relaxed text-justify">
              Rumah adat kami (Bale) beratap jerami dan memiliki lantai tanah liat unik yang dipoles kotoran kerbau kering agar sejuk, bebas nyamuk, dan tidak berbau sama sekali ketika mengering. Kami menyambut Anda untuk merasakan sejarah yang hidup ini melalui kain tenun hasil karya tangan kami.
            </p>
            <div className="pt-2">
              <Link to="/about" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sade-dark hover:text-sade-gold transition-colors">
                Pelajari Adat Tenun & Rumah Adat Kami <ArrowRight className="w-4 h-4 text-sade-gold" />
              </Link>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-sade-gold/20 shadow-md">
            <img 
              src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=1200&q=80" 
              alt="Alat Tenun Tradisional" 
              className="w-full h-[400px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* 4. Category Grid Navigation */}
      <section className="bg-sade-cream/40 py-16" id="home-category-navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="font-serif text-2xl md:text-3xl text-sade-dark font-bold">Telusuri Koleksi</h2>
            <p className="text-xs text-sade-gray mt-2 leading-relaxed">
              Jelajahi keunikan tekstur dan makna mendalam dari setiap helai kain karya penenun Sade.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link 
                key={cat.id} 
                to={`/shop?category=${cat.id}`}
                className="luxury-card rounded-2xl overflow-hidden group flex flex-col h-full border border-sade-gold/15"
              >
                <div className="relative h-48 overflow-hidden bg-sade-dark">
                  <img 
                    src={cat.image} 
                    alt={cat.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 bg-sade-dark/80 text-lg p-1.5 rounded-md">
                    {cat.icon}
                  </span>
                </div>
                <div className="p-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-serif text-sm font-bold text-sade-dark">{cat.name}</h3>
                    <p className="text-[10px] text-sade-gray mt-0.5">{cat.count}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-sade-gold group-hover:translate-x-1.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Custom Woven Divider */}
      <SadeMotifDivider />

      {/* 6. Dynamic Featured Products Tabs */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="home-featured-products">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="font-serif text-2xl md:text-3xl text-sade-dark font-bold">Karya Seni Unggulan</h2>
          <p className="text-xs text-sade-gray mt-2 leading-relaxed">
            Koleksi kain tenun pilihan yang menampilkan motif tradisional luhur dan rajutan benang premium.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex justify-center gap-3 mb-10">
          {[
            { id: "bestseller", label: "Paling Laris" },
            { id: "newarrival", label: "Koleksi Terbaru" },
            { id: "limited", label: "Edisi Terbatas" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider border transition-all ${
                activeTab === tab.id
                  ? "bg-sade-dark text-sade-cream border-sade-dark shadow-md"
                  : "bg-sade-light text-sade-dark border-sade-gold/20 hover:border-sade-gold hover:bg-sade-cream"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredProducts.map((product) => {
            const hasDiscount = product.discount > 0;
            const originalPrice = product.price;
            const finalPrice = originalPrice * (1 - product.discount / 100);
            
            return (
              <div 
                key={product.id} 
                className="luxury-card rounded-2xl overflow-hidden flex flex-col h-full border border-sade-gold/15"
              >
                {/* Image */}
                <div className="relative h-64 bg-sade-dark overflow-hidden group">
                  <img 
                    src={product.images[0]} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    {hasDiscount && (
                      <span className="bg-sade-terracotta text-sade-cream text-[9px] uppercase font-mono px-2 py-0.5 rounded font-bold">
                        DISKON {product.discount}%
                      </span>
                    )}
                    {product.stock === 0 && (
                      <span className="bg-sade-dark text-sade-beige text-[9px] uppercase font-mono px-2 py-0.5 rounded font-bold border border-sade-gold/30">
                        SEDANG DITENUN (HABIS)
                      </span>
                    )}
                  </div>

                  {/* Actions overlay */}
                  <div className="absolute inset-0 bg-sade-dark/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                    <button 
                      onClick={() => setQuickViewProduct(product)}
                      className="p-3 bg-sade-light hover:bg-sade-gold hover:text-sade-dark text-sade-dark rounded-full shadow-lg transition-colors cursor-pointer animate-none"
                      id={`view-detail-btn-${product.id}`}
                      title="Pratinjau Cepat"
                    >
                      <Eye className="w-4.5 h-4.5" />
                    </button>
                    {user && product.stock > 0 && (
                      <button 
                        onClick={() => addToCart(product.id, 1)}
                        className="p-3 bg-sade-light hover:bg-sade-gold hover:text-sade-dark text-sade-dark rounded-full shadow-lg transition-colors"
                        id={`add-to-cart-btn-${product.id}`}
                      >
                        <ShoppingBag className="w-4.5 h-4.5" />
                      </button>
                    )}
                    {user && (
                      <button 
                        onClick={() => addToWishlist(product.id)}
                        className={`p-3 rounded-full shadow-lg transition-colors ${
                          isWishlisted(product.id)
                            ? "bg-sade-gold text-sade-dark"
                            : "bg-sade-light hover:bg-sade-gold hover:text-sade-dark text-sade-dark"
                        }`}
                        id={`wishlist-btn-${product.id}`}
                      >
                        <Heart className="w-4.5 h-4.5 fill-current" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Info Block */}
                <div className="p-5 flex-grow flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-widest text-sade-gold font-bold">
                      {product.categoryName}
                    </span>
                    <h3 className="font-serif text-sm font-bold text-sade-dark mt-1 hover:text-sade-gold transition-colors">
                      <Link to={`/product/${product.slug}`}>{product.name}</Link>
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <div className="flex text-sade-gold">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3 h-3 ${i < Math.floor(product.rating) ? "fill-current" : "opacity-30"}`} 
                          />
                        ))}
                      </div>
                      <span className="text-[10px] text-sade-gray font-mono">({product.rating})</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-sade-gold/5 flex items-center justify-between">
                    <div>
                      {hasDiscount ? (
                        <div className="flex items-baseline gap-1.5">
                          <span className="price-mono text-xs text-sade-gray/65 line-through">
                            Rp {originalPrice.toLocaleString()}
                          </span>
                          <span className="price-mono text-sm text-sade-terracotta font-bold">
                            Rp {finalPrice.toLocaleString()}
                          </span>
                        </div>
                      ) : (
                        <span className="price-mono text-sm text-sade-dark font-bold">
                          Rp {originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                    
                    <span className="text-[9px] font-mono text-sade-gold uppercase">
                      Oleh {product.artisanName}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Promotional / Coupon banner */}
      <section className="bg-sade-dark text-sade-cream py-16 relative overflow-hidden border-y border-sade-gold/25" id="home-promo-banner">
        <div className="absolute inset-0 bg-sade-pattern opacity-5" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center space-y-6">
          <span className="text-xs font-mono uppercase tracking-widest text-sade-gold font-bold">
            PROMO KOMUNITAS PENENUN SADE
          </span>
          <h2 className="text-3xl md:text-4xl font-serif text-sade-cream font-bold">
            Rayakan Hari Warisan Budaya Lombok
          </h2>
          <p className="text-xs text-sade-cream/70 leading-relaxed max-w-xl mx-auto">
            Dapatkan potongan langsung <span className="text-sade-gold font-bold">10%</span> untuk setiap pembelian kain tenun manual atau selendang dalam koleksi kami. Masukkan kode kupon berikut saat pembayaran untuk menikmati subsidi langsung:
          </p>
          <div className="inline-flex items-center gap-3.5 bg-sade-cream/10 border border-sade-gold/30 px-6 py-3 rounded-lg font-mono text-sm tracking-widest text-sade-gold font-bold select-all">
            🎟️ SADEHERITAGE
          </div>
          <p className="text-[10px] text-sade-cream/40 font-mono">
            *Berlaku untuk semua koleksi tenun manual dalam periode terbatas
          </p>
        </div>
      </section>

      {/* Quick View Modal */}
      <AnimatePresence>
        {quickViewProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-sade-dark/70 backdrop-blur-sm" id="quickview-modal-overlay">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-sade-light border border-sade-gold/20 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl relative flex flex-col md:flex-row max-h-[90vh] md:max-h-none text-left"
              id="quickview-modal-content"
            >
              {/* Close Button */}
              <button 
                onClick={() => setQuickViewProduct(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-sade-dark text-sade-cream rounded-full hover:bg-sade-gold hover:text-sade-dark transition-colors cursor-pointer"
                id="quickview-close-btn"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Left Column: Image */}
              <div className="w-full md:w-1/2 h-64 md:h-[450px] bg-sade-dark">
                <img 
                  src={quickViewProduct.images[0]} 
                  alt={quickViewProduct.name} 
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Right Column: Info */}
              <div className="w-full md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto max-h-[50vh] md:max-h-[450px]">
                <div className="space-y-4">
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-widest text-sade-gold font-bold">
                      {quickViewProduct.categoryName}
                    </span>
                    <h3 className="font-serif text-lg font-bold text-sade-dark mt-1">
                      {quickViewProduct.name}
                    </h3>
                  </div>

                  {/* Price */}
                  <div className="py-2.5 px-4 bg-sade-cream/30 border border-sade-gold/10 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-[8px] uppercase font-mono text-sade-gray">Harga</p>
                      {quickViewProduct.discount > 0 ? (
                        <div className="flex items-baseline gap-1.5 mt-0.5">
                          <span className="price-mono text-xs text-sade-gray/65 line-through">
                            Rp {quickViewProduct.price.toLocaleString()}
                          </span>
                          <span className="price-mono text-sm text-sade-terracotta font-bold">
                            Rp {(quickViewProduct.price * (1 - quickViewProduct.discount / 100)).toLocaleString()}
                          </span>
                        </div>
                      ) : (
                        <span className="price-mono text-sm text-sade-dark font-bold mt-0.5 block">
                          Rp {quickViewProduct.price.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-[8px] uppercase font-mono text-sade-gray text-right">Stok</p>
                      <span className="text-[10px] font-mono text-sade-dark font-bold">
                        {quickViewProduct.stock > 0 ? `${quickViewProduct.stock} helai` : "Sedang ditenun"}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <h4 className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark mb-1">
                      Deskripsi & Kisah Motif
                    </h4>
                    <p className="text-[11px] text-sade-gray leading-relaxed text-justify line-clamp-4">
                      {quickViewProduct.description}
                    </p>
                  </div>

                  {/* Artisan micro */}
                  <div className="border-t border-sade-gold/10 pt-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-sade-gold/25 flex items-center justify-center border border-sade-gold/30 text-[11px] text-sade-dark font-bold">
                      {quickViewProduct.artisanName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-[9px] font-mono text-sade-gold uppercase">Ditenun Oleh</p>
                      <h4 className="text-xs font-serif font-bold text-sade-dark">{quickViewProduct.artisanName}</h4>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="mt-6 pt-4 border-t border-sade-gold/10 flex gap-3">
                  <Link 
                    to={`/product/${quickViewProduct.slug}`}
                    onClick={() => setQuickViewProduct(null)}
                    className="flex-1 py-2.5 px-4 bg-sade-dark hover:bg-sade-gold hover:text-sade-dark text-sade-cream text-center text-xs uppercase tracking-wider font-bold rounded-lg transition-colors flex items-center justify-center"
                    id="quickview-detail-link"
                  >
                    Detail Lengkap
                  </Link>
                  {user && quickViewProduct.stock > 0 && (
                    <button 
                      onClick={() => {
                        addToCart(quickViewProduct.id, 1);
                        setQuickViewProduct(null);
                      }}
                      className="flex-1 py-2.5 px-4 bg-sade-gold hover:bg-sade-gold/90 text-sade-dark text-center text-xs uppercase tracking-wider font-bold rounded-lg transition-all cursor-pointer"
                      id="quickview-add-cart-btn"
                    >
                      Beli Langsung
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
