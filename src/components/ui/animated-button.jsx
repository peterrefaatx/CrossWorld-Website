import React from "react";

export const AnimatedButton = ({ children, href, className = "" }) => {
  return (
    <a
      role="button"
      className={`group relative inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent via-orange-600 to-accent bg-[length:200%_100%] bg-[position:0%_0] shadow-[0_0_30px_rgba(234,88,12,0.3)] hover:shadow-[0_0_40px_rgba(234,88,12,0.5)] hover:bg-[position:100%_0] px-6 py-3 text-sm font-medium text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent/40 ${className}`}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
};
