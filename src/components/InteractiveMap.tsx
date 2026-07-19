/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

export const InteractiveMap: React.FC<{ height?: string; className?: string }> = ({ 
  height = "h-[400px]", 
  className = "" 
}) => {
  return (
    <div className={`relative w-full overflow-hidden rounded-xl border border-sade-gold/20 shadow-md ${height} ${className}`} id="interactive-map-container">
      <iframe
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3941.879435070241!2d116.29177197592476!3d-8.843936691210416!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dcdb1a64731338d%3A0x679df0f4fe6d3a95!2sSade%20Traditional%20Weaving%20Village!5e0!3m2!1sen!2sid!4v1716123456789!5m2!1sen!2sid"
        className="w-full h-full border-0 grayscale hover:grayscale-0 transition-all duration-700"
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title="Desa Wisata Sade Lombok Map"
        id="google-maps-iframe"
      />
      <div className="absolute bottom-3 left-3 bg-sade-dark/90 text-sade-cream text-xs px-3 py-1.5 rounded-md backdrop-blur-sm border border-sade-gold/30 heading-sans">
        📍 Desa Wisata Sade, Lombok Tengah, NTB
      </div>
    </div>
  );
};
