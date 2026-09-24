import React from "react";
import { Loader2 } from "lucide-react";

export function AdminButton({
  children,
  variant = "secondary",
  size = "sm",
  loading = false,
  disabled = false,
  className = "",
  icon: Icon,
  type = "button",
  ...props
}) {
  const baseClasses =
    "inline-flex items-center justify-center font-medium transition-colors duration-150 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/15 disabled:opacity-50 disabled:pointer-events-none select-none shrink-0 cursor-pointer";

  const variantClasses = {
    primary:
      "bg-[#032C48] hover:bg-[#021d30] text-white shadow-xs active:bg-[#01111d]",
    accent:
      "bg-[#F15F22] hover:bg-[#d94f18] text-white shadow-xs active:bg-[#c04312]",
    secondary:
      "bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-transparent active:bg-slate-200",
    outline:
      "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 active:bg-slate-100 shadow-xs",
    ghost:
      "bg-transparent hover:bg-slate-100 text-slate-600 hover:text-slate-900 active:bg-slate-200/60",
    danger:
      "bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 active:bg-rose-200/80",
  };

  const sizeClasses = {
    xs: "text-[11px] h-6 px-2 gap-1 rounded",
    sm: "text-xs h-8 px-2.5 gap-1.5",
    md: "text-[13px] h-9 px-3.5 gap-2",
    lg: "text-sm h-10 px-4 gap-2",
    icon: "h-8 w-8 p-0 gap-0",
    "icon-sm": "h-7 w-7 p-0 gap-0",
    "icon-xs": "h-6 w-6 p-0 gap-0 rounded",
  };

  const currentVariant = variantClasses[variant] || variantClasses.secondary;
  const currentSize = sizeClasses[size] || sizeClasses.sm;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${baseClasses} ${currentVariant} ${currentSize} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : Icon ? (
        <Icon className="w-3.5 h-3.5 shrink-0" />
      ) : null}
      {children}
    </button>
  );
}
