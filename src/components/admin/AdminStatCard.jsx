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
  accentColor = "blue", // blue | green | amber | purple
  onClick,
  className = "",
}) {
  const { isDark } = useAdminTheme();

  const accentDashMap = {
    blue: "bg-[#1A73E8] dark:bg-[#8AB4F8]",
    green: "bg-[#1E8E3E] dark:bg-[#81C995]",
    amber: "bg-[#F29900] dark:bg-[#FBBC04]",
    purple: "bg-[#9334E6] dark:bg-[#C58AF9]",
  };

  const badgeClasses = {
    default:
      "bg-[#F1F3F4] dark:bg-[#282A2C] text-[#3C4043] dark:text-[#BDC1C6] border-[#DADCE0] dark:border-[#3C4043]",
    urgent:
      "bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#D93025] dark:text-[#F28B82] border-[#FAD2CF] dark:border-[#5C2B29]",
    success:
      "bg-[#E6F4EA] dark:bg-[#133A20] text-[#137333] dark:text-[#81C995] border-[#CEEAD6] dark:border-[#1D542E]",
  };

  return (
    <div
      onClick={onClick}
      className={`rounded-lg p-3.5 sm:p-5 flex flex-col justify-between transition-all duration-150 bg-white dark:bg-[#1E1F20] border-0 shadow-none ${
        onClick
          ? "hover:bg-[#F8FAFD] dark:hover:bg-[#252729] cursor-pointer active:scale-[0.99]"
          : ""
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-1.5 sm:gap-2 mb-2 sm:mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-3 h-1 rounded-full shrink-0 ${
              accentDashMap[accentColor] || accentDashMap.blue
            }`}
          />
          <span className="text-xs font-medium truncate text-[#5F6368] dark:text-[#9AA0A6] font-gsc">
            {label}
          </span>
        </div>
        {Icon && (
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shrink-0 bg-[#F1F3F4] dark:bg-[#282A2C] text-[#5F6368] dark:text-[#9AA0A6]">
            <Icon className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
        {loading ? (
          <div className="h-7 sm:h-8 w-16 sm:w-20 bg-[#F1F3F4] dark:bg-[#303134] rounded animate-pulse" />
        ) : (
          <div className="text-xl sm:text-[26px] font-normal tracking-tight font-gsc tabular-nums text-[#202124] dark:text-[#E8EAED]">
            {value}
          </div>
        )}

        {badgeText && !loading && (
          <span
            className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
              badgeClasses[badgeVariant] || badgeClasses.default
            }`}
          >
            {badgeText}
          </span>
        )}
      </div>

      {sub && (
        <div className="text-[11px] font-normal mt-1.5 truncate text-[#5F6368] dark:text-[#9AA0A6]">
          {sub}
        </div>
      )}
    </div>
  );
}
