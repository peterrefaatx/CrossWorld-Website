import React from "react";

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
  const badgeClasses = {
    default: "bg-slate-100 text-slate-600 border-slate-200",
    urgent: "bg-rose-50 text-rose-700 border-rose-200",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between transition-colors ${
        onClick ? "hover:border-slate-300 cursor-pointer" : ""
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-medium text-slate-500 truncate">
          {label}
        </span>
        {Icon && <Icon className="w-4 h-4 text-slate-400 shrink-0" />}
      </div>

      <div className="flex items-baseline gap-2">
        {loading ? (
          <div className="h-8 w-20 bg-slate-200/60 rounded animate-pulse" />
        ) : (
          <div className="text-2xl font-semibold text-slate-900 tracking-tight tabular-nums">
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
        <div className="text-[11px] text-slate-400 font-normal mt-1.5 truncate">
          {sub}
        </div>
      )}
    </div>
  );
}
