import React from "react";
import { Link } from "react-router-dom";

export const AnimatedButton = ({ children, href, to, className = "" }) => {
  const buttonClasses = `group inline-flex items-center justify-center gap-2 rounded-[7px] bg-accent px-6 py-3 text-sm font-semibold tracking-wide text-white shadow-sm transition-all duration-200 ease-out hover:bg-accent/90 hover:shadow-md hover:-translate-y-px active:translate-y-0 active:shadow-none active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 ${className}`;

  if (to) {
    return (
      <Link to={to} className={buttonClasses}>
        {children}
      </Link>
    );
  }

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
