import React from "react";
import { Loader2 } from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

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
  const { adminTheme } = useAdminTheme();

  const themePrimaryMap = {
    zinc: "bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white shadow-[0_1px_2px_rgba(24,24,27,0.1),inset_0_1px_0_rgba(255,255,255,0.15)]",
    dark: "bg-zinc-100 hover:bg-white active:bg-zinc-200 text-zinc-950 font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.2)]",
  };

  const themeOutlineMap = {
    zinc: "bg-white hover:bg-zinc-50/80 text-zinc-700 border border-zinc-200/90 shadow-[0_1px_2px_rgba(24,24,27,0.04)]",
    dark: "bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 hover:border-zinc-600 shadow-[0_1px_2px_rgba(0,0,0,0.2)]",
  };

  const themeSecondaryMap = {
    zinc: "bg-zinc-100 hover:bg-zinc-200/80 text-zinc-800 border border-zinc-200/60 active:bg-zinc-200",
    dark: "bg-zinc-800/90 hover:bg-zinc-700/80 text-zinc-200 border border-zinc-700/70 active:bg-zinc-700",
  };

  const themeGhostMap = {
    zinc: "bg-transparent hover:bg-zinc-100/80 text-zinc-600 hover:text-zinc-900 active:bg-zinc-200/60",
    dark: "bg-transparent hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-100 active:bg-zinc-800",
  };

  const themeDangerMap = {
    zinc: "bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 active:bg-rose-200/80",
    dark: "bg-rose-950/40 hover:bg-rose-950/60 text-rose-300 border border-rose-800/60 active:bg-rose-900/40",
  };

  const baseClasses =
    "inline-flex items-center justify-center font-medium transition-all duration-150 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500/20 disabled:opacity-50 disabled:pointer-events-none select-none shrink-0 cursor-pointer";

  const variantClasses = {
    primary:
      themePrimaryMap[adminTheme] || themePrimaryMap.zinc,
    accent:
      themePrimaryMap[adminTheme] || themePrimaryMap.zinc,
    secondary:
      themeSecondaryMap[adminTheme] || themeSecondaryMap.zinc,
    outline:
      themeOutlineMap[adminTheme] || themeOutlineMap.zinc,
    ghost:
      themeGhostMap[adminTheme] || themeGhostMap.zinc,
    danger:
      themeDangerMap[adminTheme] || themeDangerMap.zinc,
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
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`${baseClasses} ${currentVariant} ${currentSize} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className={`w-3.5 h-3.5 animate-spin ${iconClassName}`} />
      ) : Icon ? (
        <Icon className={`w-3.5 h-3.5 shrink-0 ${iconClassName}`} />
      ) : null}
      {children}
    </button>
  );
});
