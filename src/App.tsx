/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.tsx";
import { Navbar } from "./components/Navbar.tsx";
import { Footer } from "./components/Footer.tsx";

// Pages
import { Home } from "./pages/Home.tsx";
import { Shop } from "./pages/Shop.tsx";
import { ProductDetail } from "./pages/ProductDetail.tsx";
import { About } from "./pages/About.tsx";
import { GalleryPage } from "./pages/GalleryPage.tsx";
import { BlogPage } from "./pages/BlogPage.tsx";
import { FAQ } from "./pages/FAQ.tsx";
import { Contact } from "./pages/Contact.tsx";
import { AuthPages } from "./pages/AuthPages.tsx";
import { Cart } from "./pages/Cart.tsx";
import { Wishlist } from "./pages/Wishlist.tsx";
import { Checkout } from "./pages/Checkout.tsx";
import { Payment } from "./pages/Payment.tsx";
import { UserDashboard } from "./pages/UserDashboard.tsx";
import { AdminDashboard } from "./pages/AdminDashboard.tsx";

// Route guard helpers
const ProtectedUserRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen bg-sade-cream flex items-center justify-center font-mono text-xs text-sade-gold">Aligning looms...</div>;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
};

const ProtectedAdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen bg-sade-cream flex items-center justify-center font-mono text-xs text-sade-gold">Aligning looms...</div>;
  return user && user.role === "ADMIN" ? <>{children}</> : <Navigate to="/" replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex flex-col min-h-screen bg-sade-cream/20 font-sans text-sade-dark antialiased selection:bg-sade-gold/30" id="sade-app-root">
          
          {/* Header sticky navigation */}
          <Navbar />
          
          {/* Dynamic page viewport */}
          <main className="flex-grow">
            <Routes>
              {/* Public Informational & E-commerce routes */}
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:slug" element={<ProductDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/contact" element={<Contact />} />

              {/* Account Gateways */}
              <Route path="/login" element={<AuthPages type="login" />} />
              <Route path="/register" element={<AuthPages type="register" />} />
              <Route path="/forgot-password" element={<AuthPages type="forgot" />} />

              {/* Authenticated user routes */}
              <Route path="/cart" element={<ProtectedUserRoute><Cart /></ProtectedUserRoute>} />
              <Route path="/wishlist" element={<ProtectedUserRoute><Wishlist /></ProtectedUserRoute>} />
              <Route path="/checkout" element={<ProtectedUserRoute><Checkout /></ProtectedUserRoute>} />
              <Route path="/payment/:id" element={<ProtectedUserRoute><Payment /></ProtectedUserRoute>} />
              <Route path="/dashboard" element={<ProtectedUserRoute><UserDashboard /></ProtectedUserRoute>} />

              {/* Admin Gateways */}
              <Route path="/admin" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>} />

              {/* Catch-all fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Footer of the platform */}
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
