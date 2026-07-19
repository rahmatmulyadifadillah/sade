/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.tsx";
import { motion } from "motion/react";
import { User, Mail, Lock, Phone, UserCheck, KeyRound, AlertCircle } from "lucide-react";

export const AuthPages: React.FC<{ type: "login" | "register" | "forgot" }> = ({ type }) => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  // Form states
  const [emailOrUser, setEmailOrUser] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOrUser || !password) return;
    setError(null);
    setSubmitting(true);

    try {
      const user = await login(emailOrUser, password);
      // Redirect based on role
      if (user.role === "ADMIN") {
        navigate("/admin");
      } else {
        navigate(redirect === "/" ? "/dashboard" : redirect);
      }
    } catch (err: any) {
      setError(err.message || "Invalid credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const { fullName, username, email, phone, password, confirmPassword } = registerForm;
    if (!fullName || !username || !email || !phone || !password || !confirmPassword) {
      setError("Semua kolom wajib diisi.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Kata sandi tidak cocok.");
      return;
    }

    if (password.length < 6) {
      setError("Kata sandi harus minimal 6 karakter.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({ fullName, username, email, phone, password });
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Pendaftaran gagal.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return;
    setSubmitting(true);
    setError(null);

    // Simulate reset request
    setTimeout(() => {
      setForgotSent(true);
      setSubmitting(false);
    }, 800);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen flex items-center justify-center bg-sade-fabric/30 py-12 px-4 sm:px-6 lg:px-8"
      id="auth-container-wrapper"
    >
      <div className="max-w-md w-full space-y-8 bg-sade-light p-8 rounded-3xl border border-sade-gold/20 shadow-md">
        
        {/* Auth Header */}
        <div className="text-center">
          <span className="font-serif text-sm tracking-[0.25em] text-sade-gold uppercase font-bold">
            Desa Sade Lombok
          </span>
          <h2 className="mt-2 text-3xl font-serif font-bold text-sade-dark">
            {type === "login" && "Selamat Datang Kembali"}
            {type === "register" && "Buat Akun Baru"}
            {type === "forgot" && "Atur Ulang Kata Sandi"}
          </h2>
          <p className="mt-2 text-xs text-sade-gray">
            {type === "login" && "Akses pembelian, pelacakan pesanan, dan keranjang belanja Anda"}
            {type === "register" && "Bergabunglah dengan pasar koperasi tenun tradisional Sade"}
            {type === "forgot" && "Masukkan email Anda untuk menerima tautan akses"}
          </p>
        </div>

        {/* Error Callout */}
        {error && (
          <div className="bg-sade-terracotta/10 border border-sade-terracotta/30 text-sade-terracotta text-xs p-3.5 rounded-lg flex items-start gap-2" id="auth-error-box">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p className="leading-relaxed">{error}</p>
          </div>
        )}

        {/* --- LOGIN FORM --- */}
        {type === "login" && (
          <form className="mt-8 space-y-5" onSubmit={handleLoginSubmit} id="login-form-inputs">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Alamat Email atau Nama Pengguna</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-sade-gold">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={emailOrUser}
                  onChange={(e) => setEmailOrUser(e.target.value)}
                  placeholder="contoh: budi@gmail.com atau budi_buyer"
                  className="w-full bg-sade-cream/20 border border-sade-gold/20 rounded-lg pl-10 pr-4 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Kata Sadi</label>
                <Link to="/forgot-password" className="text-[10px] text-sade-gold hover:underline">Lupa kata sandi?</Link>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-sade-gold">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-sade-cream/20 border border-sade-gold/20 rounded-lg pl-10 pr-4 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-sade-gold/30 text-sade-gold focus:ring-sade-gold"
              />
              <label htmlFor="remember-me" className="ml-2 block text-xs text-sade-gray select-none">
                Ingat detail sesi saya
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-sade-gold hover:bg-sade-gold/90 text-sade-dark uppercase tracking-widest font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
              id="submit-login-btn"
            >
              {submitting ? "Masuk..." : "Masuk"}
              <UserCheck className="w-4 h-4" />
            </button>

            {/* Demo Accounts Panel */}
            <div className="p-3 bg-sade-cream rounded-lg border border-sade-gold/20 mt-4">
              <p className="text-[9px] uppercase font-mono font-bold text-sade-gold">Akun Demo Default:</p>
              <div className="mt-1.5 text-[10px] text-sade-dark font-mono space-y-1">
                <p>👤 <span className="font-semibold">Pembeli:</span> user@sade.com / user123</p>
                <p>🔑 <span className="font-semibold">Admin:</span> rahmat@sade.com / admin123</p>
              </div>
            </div>

            <p className="text-center text-xs text-sade-gray mt-4">
              Belum punya akun? <Link to="/register" className="text-sade-gold hover:underline font-semibold font-bold">Daftar di sini</Link>
            </p>
          </form>
        )}

        {/* --- REGISTER FORM --- */}
        {type === "register" && (
          <form className="mt-8 space-y-4" onSubmit={handleRegisterSubmit} id="register-form-inputs">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Nama Lengkap</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-sade-gold">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={registerForm.fullName}
                  onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })}
                  placeholder="contoh: Budi Santoso"
                  className="w-full bg-sade-cream/20 border border-sade-gold/20 rounded-lg pl-10 pr-4 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Nama Pengguna</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-sade-gold">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={registerForm.username}
                  onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value.toLowerCase().trim() })}
                  placeholder="contoh: budi_buyer"
                  className="w-full bg-sade-cream/20 border border-sade-gold/20 rounded-lg pl-10 pr-4 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Alamat Email</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-sade-gold">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  placeholder="contoh: budi@gmail.com"
                  className="w-full bg-sade-cream/20 border border-sade-gold/20 rounded-lg pl-10 pr-4 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Nomor Telepon</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-sade-gold">
                  <Phone className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={registerForm.phone}
                  onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                  placeholder="contoh: +62812345678"
                  className="w-full bg-sade-cream/20 border border-sade-gold/20 rounded-lg pl-10 pr-4 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Kata Sandi</label>
                <input
                  type="password"
                  required
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full bg-sade-cream/20 border border-sade-gold/20 rounded-lg px-3 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Konfirmasi</label>
                <input
                  type="password"
                  required
                  value={registerForm.confirmPassword}
                  onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                  placeholder="••••••••"
                  className="w-full bg-sade-cream/20 border border-sade-gold/20 rounded-lg px-3 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3 bg-sade-gold hover:bg-sade-gold/90 text-sade-dark uppercase tracking-widest font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
              id="submit-register-btn"
            >
              {submitting ? "Membuat..." : "Daftar Akun"}
              <UserCheck className="w-4 h-4" />
            </button>

            <p className="text-center text-xs text-sade-gray mt-4">
              Sudah punya akun? <Link to="/login" className="text-sade-gold hover:underline font-semibold font-bold">Masuk di sini</Link>
            </p>
          </form>
        )}

        {/* --- FORGOT FORM --- */}
        {type === "forgot" && (
          <div className="mt-8" id="forgot-password-panel">
            {forgotSent ? (
              <div className="text-center space-y-4" id="forgot-success-panel">
                <KeyRound className="w-12 h-12 text-sade-gold mx-auto" />
                <h4 className="font-serif text-lg font-bold text-sade-dark">Tautan Pengaturan Ulang Terkirim</h4>
                <p className="text-xs text-sade-gray leading-relaxed">
                  Kami telah mensimulasikan pengiriman tautan pengaturan ulang kata sandi ke <span className="font-bold text-sade-dark">{forgotEmail}</span>. Pada sistem langsung, ini akan mengirimkan token pengaturan ulang kata sandi yang aman.
                </p>
                <Link to="/login" className="mt-6 block px-4 py-2 border border-sade-gold/30 bg-sade-cream/10 rounded-lg text-xs font-semibold uppercase tracking-wider text-sade-dark hover:bg-sade-cream/30 transition-all">
                  Kembali ke Halaman Masuk
                </Link>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-5" id="forgot-form-inputs">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-sade-dark">Alamat Email</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-3 flex items-center text-sade-gold">
                      <Mail className="w-4 h-4" />
                    </span>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="contoh: budi@gmail.com"
                      className="w-full bg-sade-cream/20 border border-sade-gold/20 rounded-lg pl-10 pr-4 py-2.5 text-xs text-sade-dark focus:border-sade-gold focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-sade-gold hover:bg-sade-gold/90 text-sade-dark uppercase tracking-widest font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
                  id="submit-forgot-btn"
                >
                  {submitting ? "Mengirim..." : "Kirim Tautan Atur Ulang"}
                  <KeyRound className="w-4 h-4" />
                </button>

                <p className="text-center text-xs text-sade-gray">
                  Ingat kata sandi Anda? <Link to="/login" className="text-sade-gold hover:underline font-semibold font-bold">Kembali ke Halaman Masuk</Link>
                </p>
              </form>
            )}
          </div>
        )}

      </div>
    </motion.div>
  );
};
