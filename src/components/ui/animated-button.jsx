import React from "react";
import { Link } from "react-router-dom";

export const AnimatedButton = ({ children, href, to, className = "" }) => {
  const buttonClasses = `group relative inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent via-orange-600 to-accent bg-[length:200%_100%] bg-[position:0%_0] shadow-glow hover:shadow-glow-hover hover:bg-[position:100%_0] px-6 py-3 text-sm font-medium text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent/40 ${className}`;
  
  // If 'to' prop is provided, use Link for internal navigation
  if (to) {
    return (
      <Link
        to={to}
        className={buttonClasses}
      >
        {children}
      </Link>
    );
  }
  
  // Otherwise use 'a' tag for external links
  return (
    <a
      role="button"
      className={buttonClasses}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
};
