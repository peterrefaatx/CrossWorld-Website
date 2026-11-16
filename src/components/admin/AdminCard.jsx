import React from "react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export function AdminCard({ children, className = "", ...props }) {
  return (
    <div
      className={`rounded-2xl overflow-hidden transition-all duration-150 bg-white dark:bg-[#282A2C] border-0 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_6px_16px_rgba(0,0,0,0.025)] dark:shadow-none ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function AdminCardHeader({
  children,
  title,
  _description,
  action,
  icon: Icon,
  className = "",
  ...props
}) {
  return (
    <div
      className={`px-4 sm:px-5 py-3 sm:py-4 border-b-0 flex items-center justify-between gap-3 sm:gap-4 ${className}`}
      {...props}
    >
      {title ? (
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && (
            <Icon className="w-4 h-4 shrink-0 text-[#6B7280] dark:text-[#9AA0A6]" />
          )}
          <div className="min-w-0">
            <h3 className="text-sm font-semibold tracking-tight truncate text-[#111827] dark:text-[#E8EAED] font-gsc">
              {title}
            </h3>
          </div>
        </div>
      ) : (
        children
      )}
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function AdminCardSubStrip({ children, className = "", ...props }) {
  return (
    <div
      className={`px-4 sm:px-5 py-2.5 border-b-0 bg-[#F8F9FA] dark:bg-[#202124] text-[#6B7280] dark:text-[#9AA0A6] flex items-center justify-between text-xs transition-colors ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function AdminCardContent({ children, className = "", ...props }) {
  return (
    <div className={`p-4 sm:p-5 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function AdminCardFooter({ children, className = "", ...props }) {
  return (
    <div
      className={`px-4 sm:px-5 py-3 border-t-0 bg-[#F8F9FA] dark:bg-[#202124] text-[#6B7280] dark:text-[#9AA0A6] flex items-center justify-between gap-3 text-xs ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
