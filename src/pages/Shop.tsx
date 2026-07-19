/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.tsx";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, SlidersHorizontal, Heart, ShoppingBag, 
  Star, Eye, AlertCircle, RefreshCw, X
} from "lucide-react";
import { Product } from "../types.ts";

export const Shop: React.FC = () => {
  const { user, addToCart, addToWishlist, wishlist } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // URL params
  const categoryParam = searchParams.get("category") || "";
  const searchParam = searchParams.get("search") || "";
  const sortParam = searchParams.get("sort") || "";

  // Component states
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const [search, setSearch] = useState(searchParam);
  const [category, setCategory] = useState(categoryParam);
  const [sort, setSort] = useState(sortParam);

  // Sync state with URL params
  useEffect(() => {
    setSearch(searchParam);
    setCategory(categoryParam);
    setSort(sortParam);
  }, [categoryParam, searchParam, sortParam]);

  // Load products & categories
  useEffect(() => {
    const loadCatalog = async () => {
      setLoading(true);
      try {
        const prodRes = await axios.get("/api/products", {
          params: {
            category: category || undefined,
            search: search || undefined,
            sort: sort || undefined
          }
        });
        setProducts(prodRes.data);

        // Standard categories
        const catRes = await axios.get("/api/settings");
        setCategories([
          { id: "cat_songket", name: "Songket Subahnale" },
          { id: "cat_ikat", name: "Ikat Keker" },
          { id: "cat_sarung", name: "Sarung Adat Sasak" },
          { id: "cat_selendang", name: "Selendang & Syal" },
          { id: "cat_tas", name: "Tas Kerajinan" },
          { id: "cat_aksesoris", name: "Set Aksesoris Tradisional" }
        ]);
      } catch (err) {
        console.error("Error loading catalog:", err);
      } finally {
        setLoading(false);
      }
    };
    loadCatalog();
  }, [category, search, sort]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams();
  };

  const updateParams = (newCat?: string, newSort?: string) => {
    const params: any = {};
    const finalCat = newCat !== undefined ? newCat : category;
    const finalSort = newSort !== undefined ? newSort : sort;

    if (search) params.search = search;
    if (finalCat) params.category = finalCat;
    if (finalSort) params.sort = finalSort;

    setSearchParams(params);
  };

  const handleResetFilters = () => {
    setSearch("");
    setCategory("");
    setSort("");
    setSearchParams({});
  };

  const isWishlisted = (id: string) => wishlist.some(item => item.productId === id);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-sade-fabric/30 min-h-screen py-12"
      id="shop-catalog-page"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Banner */}
        <div className="bg-sade-dark text-sade-cream rounded-3xl p-8 md:p-12 border border-sade-gold/25 relative overflow-hidden mb-12 shadow-lg">
          <div className="absolute inset-0 bg-sade-pattern opacity-5" />
          <div className="relative z-10 max-w-xl space-y-3">
            <span className="text-[10px] font-mono tracking-widest text-sade-gold uppercase font-bold">Katalog Warisan Budaya</span>
            <h1 className="text-3xl md:text-4xl font-serif text-sade-gold font-bold">Mahakarya Tenun Manual</h1>
            <p className="text-xs text-sade-cream/70 leading-relaxed text-justify">
              Setiap kain tenun ditenun secara manual dengan tangan, menjadikannya satu-satunya di dunia. Dibuat menggunakan serat katun organik, benang sutra pilihan, dan pewarna alami dari ekstrak tumbuhan lokal Sade. Filter berdasarkan kategori adat Sasak untuk menemukan kain kisah Anda.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* --- LEFT SIDEBAR: FILTERS --- */}
          <aside className="lg:col-span-3 bg-sade-light border border-sade-gold/15 rounded-2xl p-6 shadow-sm space-y-6" id="shop-filter-sidebar">
            <div className="flex items-center justify-between pb-4 border-b border-sade-gold/10">
              <h3 className="font-serif text-sm font-bold text-sade-dark flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-sade-gold" />
                Penyaring
              </h3>
              {(search || category || sort) && (
                <button 
                  onClick={handleResetFilters}
                  className="text-[10px] text-sade-terracotta hover:underline font-bold"
                >
                  Hapus Semua
                </button>
              )}
            </div>

            {/* Live Search */}
            <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2">
              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Kata Kunci</label>
              <div className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="contoh: Subahnale..."
                  className="w-full bg-sade-cream/20 border border-sade-gold/25 rounded-lg pl-3 pr-9 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
                />
                <button 
                  type="submit" 
                  className="absolute inset-y-0 right-3 flex items-center text-sade-gold"
                  aria-label="Search"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Categories */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark block">Kategori</label>
              <div className="flex flex-col gap-1.5" id="shop-category-list">
                <button
                  onClick={() => {
                    setCategory("");
                    updateParams("");
                  }}
                  className={`text-left text-xs py-2 px-3 rounded-lg font-medium transition-colors ${
                    !category
                      ? "bg-sade-gold/15 text-sade-dark border-l-2 border-sade-gold"
                      : "text-sade-gray hover:text-sade-dark hover:bg-sade-cream/30"
                  }`}
                >
                  Semua Koleksi
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setCategory(cat.id);
                      updateParams(cat.id);
                    }}
                    className={`text-left text-xs py-2 px-3 rounded-lg font-medium transition-colors ${
                      category === cat.id
                        ? "bg-sade-gold/15 text-sade-dark border-l-2 border-sade-gold"
                        : "text-sade-gray hover:text-sade-dark hover:bg-sade-cream/30"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark block">Urutkan</label>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  updateParams(undefined, e.target.value);
                }}
                className="w-full bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
              >
                <option value="">Katalog Standar</option>
                <option value="price_asc">Harga: Rendah ke Tinggi</option>
                <option value="price_desc">Harga: Tinggi ke Rendah</option>
                <option value="rating">Ulasan: Tinggi ke Rendah</option>
              </select>
            </div>
          </aside>

          {/* --- RIGHT PANEL: PRODUCTS GRID --- */}
          <main className="lg:col-span-9" id="shop-main-panel">
            {loading ? (
              <div className="flex flex-col justify-center items-center py-20 gap-3 text-sade-gold" id="shop-loading-spinner">
                <RefreshCw className="w-8 h-8 animate-spin" />
                <span className="text-xs font-mono">Merajut benang tenun...</span>
              </div>
            ) : products.length === 0 ? (
              <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-12 text-center space-y-4 shadow-sm" id="shop-empty-box">
                <AlertCircle className="w-12 h-12 text-sade-gold mx-auto" />
                <h3 className="font-serif text-lg font-bold text-sade-dark">Kain Tenun Tidak Ditemukan</h3>
                <p className="text-xs text-sade-gray leading-relaxed max-w-sm mx-auto">
                  Kami tidak menemukan kain tenun manual yang cocok dengan filter aktif Anda. Silakan bersihkan penyaring atau ganti kata kunci pencarian.
                </p>
                <button 
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 bg-sade-dark text-sade-cream text-xs uppercase tracking-wider rounded-lg hover:bg-sade-gold hover:text-sade-dark transition-all"
                >
                  Atur Ulang Katalog
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" id="shop-product-grid">
                {products.map((product) => {
                  const hasDiscount = product.discount > 0;
                  const originalPrice = product.price;
                  const finalPrice = originalPrice * (1 - product.discount / 100);

                  return (
                    <div 
                      key={product.id} 
                      className="luxury-card rounded-2xl overflow-hidden flex flex-col h-full border border-sade-gold/15"
                    >
                      {/* Image Block */}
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
                              SEDANG DITENUN
                            </span>
                          )}
                        </div>

                        {/* Actions overlay */}
                        <div className="absolute inset-0 bg-sade-dark/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                          <button 
                            onClick={() => setQuickViewProduct(product)}
                            className="p-3 bg-sade-light hover:bg-sade-gold hover:text-sade-dark text-sade-dark rounded-full shadow-lg transition-colors cursor-pointer"
                            title="Pratinjau Cepat"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </button>
                          {user && product.stock > 0 && (
                            <button 
                              onClick={() => addToCart(product.id, 1)}
                              className="p-3 bg-sade-light hover:bg-sade-gold hover:text-sade-dark text-sade-dark rounded-full shadow-lg transition-colors"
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
            )}
          </main>
        </div>
      </div>

      {/* Quick View Modal */}
      <AnimatePresence>
        {quickViewProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-sade-dark/70 backdrop-blur-sm" id="quickview-modal-overlay">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-sade-light border border-sade-gold/20 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl relative flex flex-col md:flex-row max-h-[90vh] md:max-h-none"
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
    </motion.div>
  );
};
