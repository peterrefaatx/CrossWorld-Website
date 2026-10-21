import React from "react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export function AdminCard({ children, className = "", ...props }) {
  return (
    <div
      className={`rounded-lg overflow-hidden transition-all duration-150 bg-white dark:bg-[#282A2C] border-0 shadow-none ${className}`}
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
      className={`px-4 sm:px-5 py-3 sm:py-4 border-b border-[#F0F4F9] dark:border-[#202124] flex items-center justify-between gap-3 sm:gap-4 ${className}`}
      {...props}
    >
      {title ? (
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && (
            <Icon className="w-4 h-4 shrink-0 text-[#5F6368] dark:text-[#9AA0A6]" />
          )}
          <div className="min-w-0">
            <h3 className="text-sm font-medium tracking-tight truncate text-[#202124] dark:text-[#E8EAED] font-gsc">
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
      className={`px-4 sm:px-5 py-2.5 border-b border-[#F0F4F9] dark:border-[#202124] bg-[#F8FAFD] dark:bg-[#202124] text-[#5F6368] dark:text-[#9AA0A6] flex items-center justify-between text-xs transition-colors ${className}`}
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
      className={`px-4 sm:px-5 py-3 border-t border-[#F0F4F9] dark:border-[#202124] bg-[#F8FAFD] dark:bg-[#202124] text-[#5F6368] dark:text-[#9AA0A6] flex items-center justify-between gap-3 text-xs ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
