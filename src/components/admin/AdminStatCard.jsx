import React from "react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export function AdminStatCard({
  label,
  value,
  sub,
  icon: Icon,
  loading = false,
  badgeText,
  badgeVariant = "default", // default | urgent | success
  onClick,
  className = "",
}) {
  const { adminTheme } = useAdminTheme();

  const themeStyles = {
    zinc: {
      card: "bg-white border-zinc-200/90 shadow-[0_1px_3px_rgba(24,24,27,0.04),0_0_0_1px_rgba(24,24,27,0.02)]",
      hover: "hover:border-zinc-300",
      value: "text-zinc-900",
      sub: "text-zinc-400",
      label: "text-zinc-500",
      icon: "text-zinc-400",
      badgeDefault: "bg-zinc-100 text-zinc-600 border-zinc-200",
    },
    dark: {
      card: "bg-[#121214] border-zinc-800 shadow-[0_1px_3px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.04)]",
      hover: "hover:border-zinc-700",
      value: "text-zinc-50",
      sub: "text-zinc-500",
      label: "text-zinc-400",
      icon: "text-zinc-500",
      badgeDefault: "bg-zinc-800 text-zinc-300 border-zinc-700",
    },
  };

  const th = themeStyles[adminTheme] || themeStyles.zinc;

  const badgeClasses = {
    default: th.badgeDefault,
    urgent: adminTheme === "dark" ? "bg-rose-950/60 text-rose-300 border-rose-800/80" : "bg-rose-50 text-rose-700 border-rose-200",
    success: adminTheme === "dark" ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/80" : "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  return (
    <div
      onClick={onClick}
      className={`border rounded-xl p-5 flex flex-col justify-between transition-all ${th.card} ${
        onClick ? `${th.hover} cursor-pointer` : ""
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className={`text-xs font-medium truncate ${th.label}`}>
          {label}
        </span>
        {Icon && <Icon className={`w-4 h-4 shrink-0 ${th.icon}`} />}
      </div>

      <div className="flex items-baseline gap-2">
        {loading ? (
          <div className="h-8 w-20 bg-zinc-200/60 dark:bg-zinc-800 rounded animate-pulse" />
        ) : (
          <div className={`text-2xl font-semibold tracking-tight tabular-nums ${th.value}`}>
            {value}
          </div>
        )}

        {badgeText && !loading && (
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badgeClasses[badgeVariant] || badgeClasses.default}`}
          >
            {badgeText}
          </span>
        )}
      </div>

      {sub && (
        <div className={`text-[11px] font-normal mt-1.5 truncate ${th.sub}`}>
          {sub}
        </div>
      )}
    </div>
  );
}
