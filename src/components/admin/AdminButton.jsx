import React from "react";
import { Loader2 } from "lucide-react";

export const AdminButton = React.forwardRef(function AdminButton(
  {
    children,
    variant = "secondary",
    size = "sm",
    loading = false,
    disabled = false,
    className = "",
    icon: Icon,
    iconClassName = "",
    type = "button",
    ...props
  },
  ref
) {
  const isIconOnly = size === "icon" || size === "icon-sm" || size === "icon-xs" || !children;

  if (isIconOnly) {
    const iconSizeClasses = {
      icon: "h-10 w-10 p-0 rounded-xl",
      "icon-sm": "h-8 w-8 p-0 rounded-lg",
      "icon-xs": "h-6 w-6 p-0 rounded-md",
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={`inline-flex items-center justify-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]/30 dark:focus-visible:ring-white/40 disabled:opacity-50 disabled:pointer-events-none select-none shrink-0 cursor-pointer bg-transparent hover:bg-black/5 dark:hover:bg-white/10 ${
          iconSizeClasses[size] || "h-10 w-10 p-0 rounded-xl"
        } ${className}`}
        {...props}
      >
        {loading ? (
          <Loader2 className={`w-3.5 h-3.5 animate-spin ${iconClassName}`} />
        ) : Icon ? (
          <Icon className={`w-3.5 h-3.5 shrink-0 ${iconClassName}`} />
        ) : null}
      </button>
    );
  }

  // Uiverse.io alexmaracinaru CTA Button System
  const variantClass =
    variant === "danger"
      ? "cta-danger"
      : variant === "secondary" || variant === "ghost"
      ? "cta-secondary"
      : "cta-primary";

  const sizeTextClasses = {
    xs: "text-[11px]",
    sm: "text-xs",
    md: "text-[13px]",
    lg: "text-sm",
  };

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`cta font-gsc group disabled:opacity-50 disabled:cursor-not-allowed ${variantClass} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin mr-2 shrink-0" />
      ) : null}

      <span className={`hover-underline-animation ${sizeTextClasses[size] || "text-xs"}`}>
        {children}
      </span>

      {Icon ? (
        <Icon className={`w-3.5 h-3.5 ml-2 shrink-0 ${iconClassName}`} />
      ) : (
        <svg
          className="w-4 h-2.5 ml-2 shrink-0"
          viewBox="0 0 16 10"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M1 5h14M11 1l4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  );
});

AdminButton.displayName = "AdminButton";
