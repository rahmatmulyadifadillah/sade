/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

export const SadeMotifDivider: React.FC<{ className?: string }> = ({ className = "" }) => {
  return (
    <div className={`w-full flex items-center justify-center py-6 gap-4 overflow-hidden select-none ${className}`} id="sade-motif-divider">
      <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-sade-gold/40" />
      <div className="flex items-center gap-1.5 text-sade-gold">
        {/* Repeating traditional geometric star/diamond pattern (Subahnale style) */}
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z" />
        </svg>
        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
          <path d="M12 0l3.5 8.5L24 12l-8.5 3.5L12 24l-3.5-8.5L0 12l8.5-3.5z" />
        </svg>
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z" />
        </svg>
      </div>
      <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-sade-gold/40" />
    </div>
  );
};
