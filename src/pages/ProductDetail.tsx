/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.tsx";
import { SadeMotifDivider } from "../components/SadeMotifDivider.tsx";
import { motion, AnimatePresence } from "motion/react";
import { 
  Heart, ShoppingBag, Star, ShieldCheck, Sprout, 
  ChevronRight, Award, HelpCircle, CheckCircle, Clock,
  MessageSquare, Send
} from "lucide-react";
import { Product } from "../types.ts";

export const ProductDetail: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, addToCart, addToWishlist, wishlist } = useAuth();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Custom configurations
  const [customColor, setCustomColor] = useState("Original");
  const [customSize, setCustomSize] = useState("Standard");
  const [customNotes, setCustomNotes] = useState("");
  const [added, setAdded] = useState(false);

  // Reviews and eligibility states
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [isEligible, setIsEligible] = useState(false);
  
  // Review form states
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    axios.get(`/api/products/${slug}`)
      .then(res => {
        setProduct(res.data.product);
        setRelated(res.data.related);
        setActiveImg(res.data.product.images[0]);
        setQuantity(1);
        setCustomColor("Original");
        setCustomSize("Standard");
        setCustomNotes("");
        setAdded(false);
      })
      .catch(err => {
        console.error("Failed to load product detail:", err);
        navigate("/shop");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [slug, navigate]);

  useEffect(() => {
    if (!product) return;
    
    // Load reviews
    setReviewsLoading(true);
    axios.get(`/api/reviews/${product.id}`)
      .then(res => {
        setReviews(res.data);
      })
      .catch(err => {
        console.error("Gagal memuat ulasan:", err);
      })
      .finally(() => {
        setReviewsLoading(false);
      });

    // Check review eligibility
    if (user) {
      axios.get(`/api/reviews/eligible/${product.id}`)
        .then(res => {
          setIsEligible(res.data.eligible);
        })
        .catch(err => {
          console.error("Gagal mengecek kelayakan ulasan:", err);
          setIsEligible(false);
        });
    } else {
      setIsEligible(false);
    }
  }, [product, user]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setReviewError(null);
    setReviewSuccess(null);
    
    if (!commentInput.trim()) {
      setReviewError("Silakan isi komentar ulasan Anda.");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await axios.post("/api/reviews", {
        productId: product.id,
        rating: ratingInput,
        comment: commentInput
      });

      setReviewSuccess("Terima kasih! Ulasan Anda berhasil diterbitkan.");
      setCommentInput("");
      setRatingInput(5);
      
      // Add the new review to local list
      setReviews(prev => [res.data, ...prev]);

      // Reload product details to update average rating and reviewsCount
      const prodRes = await axios.get(`/api/products/${slug}`);
      setProduct(prodRes.data.product);
    } catch (err: any) {
      console.error("Gagal mengirim ulasan:", err);
      setReviewError(err.response?.data?.error || "Gagal memproses ulasan Anda. Silakan coba lagi.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-32 text-sade-gold gap-2" id="detail-loading">
        <div className="w-8 h-8 border-4 border-sade-gold border-t-transparent rounded-full animate-spin" />
        <span className="font-mono text-xs">Menyingkap sejarah motif tenun...</span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-32 max-w-md mx-auto" id="detail-not-found">
        <p className="text-sm text-sade-gray">Mahakarya tenun tidak ditemukan.</p>
        <Link to="/shop" className="mt-4 inline-block px-5 py-2 bg-sade-dark text-sade-cream rounded-lg text-xs uppercase font-bold tracking-wider">
          Kembali ke Toko
        </Link>
      </div>
    );
  }

  const hasDiscount = product.discount > 0;
  const originalPrice = product.price;
  const finalPrice = originalPrice * (1 - product.discount / 100);

  const handleAddToCart = async () => {
    if (!user) {
      navigate(`/login?redirect=/product/${product.slug}`);
      return;
    }
    
    const customOptions = {
      colorway: customColor,
      sizeSpecification: customSize,
      artisanMessage: customNotes
    };

    await addToCart(product.id, quantity, customOptions);
    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  const isWishlisted = wishlist.some(item => item.productId === product.id);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-sade-fabric/30 min-h-screen py-12"
      id="product-detail-page"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-sade-gray mb-8" id="detail-breadcrumb">
          <Link to="/" className="hover:text-sade-gold transition-colors">Beranda</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/shop" className="hover:text-sade-gold transition-colors">Katalog</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-sade-dark font-medium">{product.name}</span>
        </div>

        {/* Core Detail Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20" id="detail-core-grid">
          {/* --- LEFT COLUMN: IMAGE THUMBNAIL SWITCHER --- */}
          <div className="lg:col-span-6 space-y-4" id="detail-images-column">
            <div className="relative rounded-2xl overflow-hidden bg-sade-dark h-[480px] border border-sade-gold/15">
              <img 
                src={activeImg} 
                alt={product.name} 
                className="w-full h-full object-cover"
              />
              {hasDiscount && (
                <span className="absolute top-4 left-4 bg-sade-terracotta text-sade-cream text-xs font-mono font-bold px-3 py-1 rounded-md">
                  -{product.discount}% SUBSIDI KOPERASI
                </span>
              )}
            </div>

            {/* Thumbnail selector */}
            <div className="flex gap-4" id="detail-thumbnails-row">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border bg-sade-dark relative transition-all ${
                    activeImg === img 
                      ? "border-sade-gold ring-2 ring-sade-gold/30 scale-95" 
                      : "border-sade-gold/15 opacity-60 hover:opacity-100"
                  }`}
                  id={`thumbnail-selector-${i}`}
                >
                  <img src={img} alt={`Thumbnail ${i}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* --- RIGHT COLUMN: INFO & PURCHASE FORM --- */}
          <div className="lg:col-span-6 space-y-6" id="detail-info-column">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-sade-gold font-bold block">
                {product.categoryName}
              </span>
              <h1 className="text-3xl md:text-4xl font-serif text-sade-dark font-bold tracking-tight mt-1">
                {product.name}
              </h1>

              {/* Stars */}
              <div className="flex items-center gap-2 mt-2">
                <div className="flex text-sade-gold">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-4 h-4 ${i < Math.floor(product.rating) ? "fill-current" : "opacity-30"}`} 
                    />
                  ))}
                </div>
                <span className="text-xs text-sade-gray font-mono">(Rating {product.rating} / 5.0)</span>
              </div>
            </div>

            {/* Price section */}
            <div className="p-5 bg-sade-light border border-sade-gold/15 rounded-xl flex items-center justify-between" id="detail-price-box">
              <div>
                <p className="text-[10px] uppercase font-mono tracking-wider text-sade-gray">Harga Koperasi Keadilan Perdagangan</p>
                {hasDiscount ? (
                  <div className="flex items-baseline gap-2.5 mt-1">
                    <span className="price-mono text-sm text-sade-gray/65 line-through">
                      Rp {originalPrice.toLocaleString()}
                    </span>
                    <span className="price-mono text-2xl text-sade-terracotta font-bold">
                      Rp {finalPrice.toLocaleString()}
                    </span>
                  </div>
                ) : (
                  <span className="price-mono text-2xl text-sade-dark font-bold mt-1 block">
                    Rp {originalPrice.toLocaleString()}
                  </span>
                )}
              </div>

              {/* Stock */}
              <div className="text-right">
                <p className="text-[10px] uppercase font-mono tracking-wider text-sade-gray">Ketersediaan Alat Tenun</p>
                {product.stock > 0 ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 text-xs font-semibold rounded-full mt-1.5 border border-green-200">
                    <CheckCircle className="w-3.5 h-3.5" /> SIAP DIKIRIM ({product.stock} tersisa)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-sade-dark text-sade-beige text-xs font-semibold rounded-full mt-1.5 border border-sade-gold/30 font-mono">
                    SEDANG DITENUN (HABIS)
                  </span>
                )}
              </div>
            </div>

            {/* CONFIGURATOR (Options Selection) */}
            {product.stock > 0 && (
              <div className="p-5 bg-sade-light border border-sade-gold/15 rounded-xl space-y-4" id="detail-configurator">
                <h3 className="font-serif text-sm font-bold text-sade-dark pb-2 border-b border-sade-gold/5 flex items-center gap-2">
                  <Award className="w-4 h-4 text-sade-gold" />
                  Kustomisasi Tenun
                </h3>

                {/* Color option */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Skema Benang</label>
                    <select
                      value={customColor}
                      onChange={(e) => setCustomColor(e.target.value)}
                      className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none focus:ring-0"
                    >
                      <option value="Original">Pewarna Alami Asli</option>
                      <option value="IndigoFermented">Biru Fermentasi Indigo</option>
                      <option value="MahoganyWarm">Cokelat Tanah Liat Mahoni</option>
                      <option value="GoldAccent">Hiasan Benang Emas</option>
                    </select>
                  </div>

                  {/* Size option */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Ukuran Hasil Tenun</label>
                    <select
                      value={customSize}
                      onChange={(e) => setCustomSize(e.target.value)}
                      className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none focus:ring-0"
                    >
                      <option value="Standard">Standar (sekitar 200 x 100 cm)</option>
                      <option value="Wide">Lebar (sekitar 220 x 115 cm)</option>
                      <option value="Compact">Kompak (sekitar 180 x 85 cm)</option>
                    </select>
                  </div>
                </div>

                {/* Notes/Message to artisan */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Pesan untuk Pengrajin / Catatan Kustom</label>
                  <input
                    type="text"
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="Contoh: Mohon gunakan warna biru indigo yang lebih pekat di bagian pinggir..."
                    className="bg-sade-cream/20 border border-sade-gold/25 rounded-lg px-3 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Purchase Row */}
            <div className="flex items-center gap-4 pt-4" id="detail-purchase-row">
              {product.stock > 0 && (
                <div className="flex items-center border border-sade-gold/25 bg-sade-light rounded-lg overflow-hidden">
                  <button 
                    onClick={() => setQuantity(prev => (prev > 1 ? prev - 1 : 1))}
                    className="px-4 py-3 text-xs font-bold text-sade-dark hover:bg-sade-cream transition-colors"
                  >
                    -
                  </button>
                  <span className="px-4 text-xs font-mono font-bold text-sade-dark">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(prev => (prev < product.stock ? prev + 1 : product.stock))}
                    className="px-4 py-3 text-xs font-bold text-sade-dark hover:bg-sade-cream transition-colors"
                  >
                    +
                  </button>
                </div>
              )}

              {product.stock > 0 ? (
                <button
                  onClick={handleAddToCart}
                  disabled={added}
                  className={`flex-1 py-3.5 px-6 uppercase tracking-widest font-bold text-xs rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 ${
                    added
                      ? "bg-green-600 text-sade-cream"
                      : "bg-sade-gold hover:bg-sade-gold/90 text-sade-dark"
                  }`}
                  id="detail-add-to-cart-button"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {added ? "Berhasil Ditambahkan ke Keranjang" : "Masukkan ke Keranjang Belanja"}
                </button>
              ) : (
                <button
                  disabled
                  className="flex-1 py-3.5 px-6 bg-sade-gray/20 text-sade-gray border border-sade-gray/30 uppercase tracking-widest font-bold text-xs rounded-lg cursor-not-allowed text-center"
                >
                  Sedang Ditenun (Habis)
                </button>
              )}

              <button
                onClick={() => addToWishlist(product.id)}
                className={`p-3.5 rounded-lg border transition-all ${
                  isWishlisted
                    ? "bg-sade-gold text-sade-dark border-sade-gold shadow-md"
                    : "bg-sade-light border-sade-gold/25 text-sade-dark hover:border-sade-gold"
                }`}
                id="detail-wishlist-button"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? "fill-current" : ""}`} />
              </button>
            </div>

            {/* Micro assurances */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-sade-gold/10 text-[10px] text-sade-gray font-mono">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-sade-gold" /> Sertifikasi Asal Sasak NTB</span>
              <span className="flex items-center gap-1.5"><Sprout className="w-4 h-4 text-sade-gold" /> Pintalan Tangan Katun Organik</span>
            </div>
          </div>
        </div>

        {/* Traditional Story panels (Artisan & Motif detail) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 border-t border-sade-gold/15 pt-16 mb-20" id="detail-stories-section">
          {/* Motif panel */}
          <div className="bg-sade-light border border-sade-gold/15 rounded-2xl p-8 space-y-4 shadow-sm">
            <span className="text-[10px] font-mono tracking-widest text-sade-gold uppercase font-bold">Filosofi Tenun</span>
            <h3 className="font-serif text-xl font-bold text-sade-dark">Makna Motif</h3>
            <p className="text-xs text-sade-gray leading-relaxed text-justify">
              {product.motifStory}
            </p>
          </div>

          {/* Artisan Profile */}
          <div className="bg-sade-dark text-sade-cream rounded-2xl p-8 space-y-4 border border-sade-gold/30 relative overflow-hidden shadow-md">
            <div className="absolute inset-0 bg-sade-pattern opacity-5" />
            <div className="relative z-10 space-y-4">
              <span className="text-[10px] font-mono tracking-widest text-sade-gold uppercase font-bold">Pembuat</span>
              <h3 className="font-serif text-xl font-bold text-sade-gold">Profil Maestro Pengrajin</h3>
              
              <div className="flex items-center gap-4 pb-4 border-b border-sade-gold/20">
                <div className="w-12 h-12 rounded-full bg-sade-gold/20 flex items-center justify-center border border-sade-gold/35 text-sade-gold font-bold text-lg">
                  {product.artisanName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-serif text-base font-bold text-sade-cream">{product.artisanName}</h4>
                  <p className="text-[10px] text-sade-beige/80 font-mono mt-0.5">Koperasi Maestro Penenun Sade</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-[11px] font-mono">
                <div>
                  <p className="text-sade-beige/50 uppercase text-[9px]">Durasi Menenun</p>
                  <p className="font-bold text-sade-cream mt-0.5 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-sade-gold" /> {product.daysToWeave} Hari Pengerjaan
                  </p>
                </div>
                <div>
                  <p className="text-sade-beige/50 uppercase text-[9px]">Skema Kompensasi</p>
                  <p className="font-bold text-sade-gold mt-0.5">100% Perdagangan Adil Langsung</p>
                </div>
              </div>

              <p className="text-xs text-sade-cream/70 leading-relaxed text-justify mt-2">
                "Leluhur kami mengajarkan bahwa saat kami menata benang, kami juga menata pikiran kami. Setiap warna dan motif belah ketupat adalah surat cinta dari Sade untuk dunia." — {product.artisanName}
              </p>
            </div>
          </div>
        </div>

        {/* Custom Woven Divider */}
        <SadeMotifDivider />

        {/* Reviews Section */}
        <div className="my-16 bg-sade-light border border-sade-gold/15 rounded-2xl p-8 shadow-sm space-y-8" id="product-reviews-container">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-sade-gold/10">
            <div>
              <h3 className="font-serif text-xl font-bold text-sade-dark flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-sade-gold" />
                Ulasan & Penilaian Pembeli
              </h3>
              <p className="text-xs text-sade-gray mt-1">
                Pendapat jujur dari mereka yang telah merasakan kehangatan tenun Sasak.
              </p>
            </div>
            
            {/* Summary rating */}
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-2xl font-bold text-sade-dark">{product.rating}</span>
                <span className="text-xs text-sade-gray block">dari {product.reviewsCount} ulasan</span>
              </div>
              <div className="flex text-sade-gold">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-5 h-5 ${i < Math.floor(product.rating) ? "fill-current" : "opacity-30"}`} 
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Reviews List */}
            <div className="lg:col-span-7 space-y-6">
              {reviewsLoading ? (
                <div className="text-center py-8 text-sade-gray text-xs">Memuat ulasan pembeli...</div>
              ) : reviews.length === 0 ? (
                <div className="text-center py-12 bg-sade-cream/20 rounded-xl border border-dashed border-sade-gold/20 space-y-2">
                  <Star className="w-8 h-8 text-sade-gold/40 mx-auto" />
                  <p className="text-xs text-sade-dark font-semibold">Belum Ada Ulasan</p>
                  <p className="text-[10px] text-sade-gray max-w-xs mx-auto">
                    Jadilah pembeli pertama yang menceritakan keunikan tenun ini kepada dunia!
                  </p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="p-5 bg-sade-cream/10 border border-sade-gold/10 rounded-xl space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-sade-dark flex items-center justify-center border border-sade-gold/35 text-sade-gold font-bold text-sm">
                            {rev.userName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-sade-dark block">{rev.userName}</span>
                            <span className="text-[9px] text-sade-gray block font-mono">
                              {new Date(rev.createdAt).toLocaleDateString("id-ID", {
                                year: "numeric",
                                month: "long",
                                day: "numeric"
                              })}
                            </span>
                          </div>
                        </div>
                        <div className="flex text-sade-gold">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-3.5 h-3.5 ${i < rev.rating ? "fill-current" : "opacity-20"}`} 
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-sade-gray leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Write a Review Form */}
            <div className="lg:col-span-5">
              {isEligible ? (
                <form onSubmit={handleSubmitReview} className="p-6 bg-sade-cream/20 border border-sade-gold/25 rounded-2xl space-y-4">
                  <h4 className="font-serif text-sm font-bold text-sade-dark border-b border-sade-gold/10 pb-2">
                    Tulis Ulasan Anda
                  </h4>
                  <p className="text-[10px] text-sade-gray leading-relaxed">
                    Bagikan pengalaman Anda menggunakan kain tenun Sasak ini untuk membantu pencinta tenun lainnya.
                  </p>

                  {/* Star Rating Input */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark block">
                      Penilaian Bintang
                    </label>
                    <div className="flex gap-2 text-sade-gold">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRatingInput(star)}
                          className="hover:scale-110 transition-transform focus:outline-none"
                        >
                          <Star 
                            className={`w-7 h-7 ${star <= ratingInput ? "fill-current" : "opacity-35"}`} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment Input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">
                      Ulasan & Pengalaman Kustomisasi *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Tuliskan ulasan Anda mengenai kehalusan tenun, keindahan warna indigo, atau keramahan maestro penenun..."
                      className="bg-sade-light border border-sade-gold/25 rounded-lg px-3 py-2 text-xs text-sade-dark focus:border-sade-gold focus:outline-none resize-none"
                    />
                  </div>

                  {reviewError && (
                    <p className="text-[10px] text-sade-terracotta font-medium flex items-center gap-1">
                      ⚠️ {reviewError}
                    </p>
                  )}

                  {reviewSuccess && (
                    <p className="text-[10px] text-green-700 font-semibold flex items-center gap-1">
                      ✅ {reviewSuccess}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full py-2.5 bg-sade-dark hover:bg-sade-gold hover:text-sade-dark text-sade-cream text-xs font-bold uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-1.5"
                  >
                    {submittingReview ? "Mengirim..." : "Kirim Ulasan Resmi"}
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <div className="p-6 bg-sade-cream/15 border border-dashed border-sade-gold/15 rounded-2xl text-center space-y-3">
                  <Star className="w-7 h-7 text-sade-gold/40 mx-auto" />
                  <h4 className="font-serif text-xs font-bold text-sade-dark">Kunci Penulisan Ulasan</h4>
                  <p className="text-[10px] text-sade-gray leading-relaxed max-w-xs mx-auto">
                    Demi menjaga integritas dan keaslian ulasan, fitur ulasan hanya terbuka secara eksklusif bagi pelanggan yang telah melakukan pembelian serta pelunasan pesanan untuk produk ini.
                  </p>
                  {user ? (
                    <Link
                      to="/shop"
                      className="inline-block text-[10px] uppercase tracking-wider font-bold text-sade-gold hover:underline"
                    >
                      Beli Kain Tenun Sekarang →
                    </Link>
                  ) : (
                    <Link
                      to={`/login?redirect=/product/${product.slug}`}
                      className="inline-block text-[10px] uppercase tracking-wider font-bold text-sade-gold hover:underline"
                    >
                      Masuk Akun untuk Membeli →
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        {related.length > 0 && (
          <div className="py-12" id="detail-related-section">
            <div className="text-center max-w-xl mx-auto mb-10">
              <h2 className="font-serif text-2xl md:text-3xl text-sade-dark font-bold">Mahakarya Terkait</h2>
              <p className="text-xs text-sade-gray mt-2 leading-relaxed">
                Jelajahi pola serupa yang ditenun oleh kolektif pengrajin wanita di Lombok Tengah.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {related.map((item) => {
                const itemHasDiscount = item.discount > 0;
                const itemPrice = item.price * (1 - item.discount / 100);
                return (
                  <div 
                    key={item.id} 
                    className="luxury-card rounded-2xl overflow-hidden flex flex-col h-full border border-sade-gold/15"
                  >
                    <div className="relative h-56 bg-sade-dark">
                      <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-sade-dark/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <Link 
                          to={`/product/${item.slug}`} 
                          className="px-4 py-2 bg-sade-light text-sade-dark rounded-md text-xs font-semibold tracking-wider uppercase border border-sade-gold/25"
                        >
                          Lihat Mahakarya
                        </Link>
                      </div>
                    </div>
                    <div className="p-4 flex-grow flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] font-mono uppercase text-sade-gold font-bold">{item.categoryName}</span>
                        <h4 className="font-serif text-sm font-bold text-sade-dark mt-1 truncate">
                          <Link to={`/product/${item.slug}`}>{item.name}</Link>
                        </h4>
                      </div>
                      <div className="mt-4 pt-2.5 border-t border-sade-gold/5 flex items-center justify-between">
                        <span className="price-mono text-xs text-sade-dark font-bold">Rp {itemPrice.toLocaleString()}</span>
                        <span className="text-[9px] font-mono text-sade-gray">Oleh {item.artisanName}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
