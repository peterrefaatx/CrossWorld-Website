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
  const { isDark } = useAdminTheme();

  const variantClasses = {
    primary:
      "bg-[#1A73E8] hover:bg-[#1557B0] active:bg-[#174EA6] text-white shadow-[0_1px_2px_rgba(60,64,67,0.3)] font-medium",
    accent:
      "bg-[#1A73E8] hover:bg-[#1557B0] active:bg-[#174EA6] text-white shadow-[0_1px_2px_rgba(60,64,67,0.3)] font-medium",
    outline:
      "border border-[#DADCE0] dark:border-[#5F6368] bg-white dark:bg-[#202124] text-[#1A73E8] dark:text-[#8AB4F8] hover:bg-[#F8FAFD] dark:hover:bg-[#282A2C] shadow-[0_1px_2px_rgba(60,64,67,0.06)] font-medium",
    secondary:
      "bg-[#F1F3F4] dark:bg-[#303134] text-[#202124] dark:text-[#E8EAED] hover:bg-[#E8EAED] dark:hover:bg-[#3C4043] border border-transparent font-medium",
    ghost:
      "bg-transparent hover:bg-[#F1F3F4] dark:hover:bg-[#303134] text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED]",
    danger:
      "bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#D93025] dark:text-[#F28B82] border border-[#FAD2CF] dark:border-[#5C2B29] hover:bg-[#FAD2CF] dark:hover:bg-[#4C2424]",
  };

  const sizeClasses = {
    xs: "text-[11px] h-7 px-2.5 gap-1 rounded-full",
    sm: "text-xs h-8 px-3.5 gap-1.5 rounded-full",
    md: "text-[13px] h-9 px-4 gap-2 rounded-full",
    lg: "text-sm h-10 px-5 gap-2 rounded-full",
    icon: "h-8 w-8 p-0 gap-0 rounded-full",
    "icon-sm": "h-7 w-7 p-0 gap-0 rounded-full",
    "icon-xs": "h-6 w-6 p-0 gap-0 rounded-full",
  };

  const currentVariant = variantClasses[variant] || variantClasses.secondary;
  const currentSize = sizeClasses[size] || sizeClasses.sm;

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-gsc transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]/40 disabled:opacity-50 disabled:pointer-events-none select-none shrink-0 cursor-pointer ${currentVariant} ${currentSize} ${className}`}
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

AdminButton.displayName = "AdminButton";
