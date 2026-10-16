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
      card: "bg-white border border-zinc-200/80 shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_4px_16px_-4px_rgba(0,0,0,0.06),0_12px_24px_-8px_rgba(0,0,0,0.08)]",
      hover: "hover:border-zinc-300 hover:shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_8px_24px_-4px_rgba(0,0,0,0.09),0_20px_36px_-8px_rgba(0,0,0,0.12)] hover:-translate-y-0.5",
      value: "text-zinc-900",
      sub: "text-zinc-400",
      label: "text-zinc-500",
      iconBox: "bg-zinc-50/80 border-zinc-200/70 text-zinc-600",
      badgeDefault: "bg-zinc-100 text-zinc-700 border-zinc-200/70",
    },
    dark: {
      card: "bg-[#1c1c21] border border-zinc-800/90 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_8px_24px_-4px_rgba(0,0,0,0.55)]",
      hover: "hover:border-zinc-700 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_16px_36px_-6px_rgba(0,0,0,0.7)] hover:-translate-y-0.5",
      value: "text-zinc-100",
      sub: "text-zinc-400",
      label: "text-zinc-400",
      iconBox: "bg-[#24242b] border-zinc-700/80 text-zinc-300",
      badgeDefault: "bg-[#272730] text-zinc-300 border-zinc-700",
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
      className={`rounded-2xl p-5 flex flex-col justify-between transition-all duration-150 ${th.card} ${
        onClick ? `${th.hover} cursor-pointer` : ""
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className={`text-xs font-medium truncate ${th.label}`}>
          {label}
        </span>
        {Icon && (
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${th.iconBox}`}>
            <Icon className="w-3.5 h-3.5" />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2">
        {loading ? (
          <div className="h-8 w-20 bg-zinc-200/60 dark:bg-zinc-800 rounded animate-pulse" />
        ) : (
          <div className={`text-2xl font-semibold tracking-tight font-mono tabular-nums ${th.value}`}>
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
