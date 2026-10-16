import React from "react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export function AdminCard({ children, className = "", ...props }) {
  const { adminTheme } = useAdminTheme();

  const themeCardStyles = {
    zinc: "bg-white border border-zinc-200/80 shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_8px_20px_-4px_rgba(0,0,0,0.08),0_24px_48px_-12px_rgba(0,0,0,0.12)]",
    dark: "bg-[#1c1c21] border border-zinc-800/90 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_12px_32px_-8px_rgba(0,0,0,0.65)]",
  };

  const currentStyle = themeCardStyles[adminTheme] || themeCardStyles.zinc;

  return (
    <div
      className={`rounded-2xl overflow-hidden transition-all duration-150 ${currentStyle} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function AdminCardHeader({
  children,
  title,
  description,
  action,
  icon: Icon,
  className = "",
  ...props
}) {
  const { adminTheme } = useAdminTheme();

  const themeHeaderStyles = {
    zinc: {
      border: "border-zinc-100",
      title: "text-zinc-900",
      desc: "text-zinc-500",
      icon: "text-zinc-500",
    },
    dark: {
      border: "border-zinc-800/90",
      title: "text-zinc-100",
      desc: "text-zinc-400",
      icon: "text-zinc-400",
    },
  };

  const th = themeHeaderStyles[adminTheme] || themeHeaderStyles.zinc;

  return (
    <div
      className={`px-5 py-3.5 border-b flex items-center justify-between gap-4 ${th.border} ${className}`}
      {...props}
    >
      {title || description ? (
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && <Icon className={`w-4 h-4 shrink-0 ${th.icon}`} />}
          <div className="min-w-0">
            {title && (
              <h3 className={`text-sm font-semibold tracking-tight truncate ${th.title}`}>
                {title}
              </h3>
            )}
            {description && (
              <p className={`text-xs mt-0.5 truncate ${th.desc}`}>
                {description}
              </p>
            )}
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
  const { adminTheme } = useAdminTheme();

  const themeSubStripStyles = {
    zinc: "bg-zinc-50/70 border-zinc-200/70 text-zinc-600",
    dark: "bg-[#222228] border-zinc-800 text-zinc-400",
  };

  const currentSubStrip = themeSubStripStyles[adminTheme] || themeSubStripStyles.zinc;

  return (
    <div
      className={`px-5 py-3 border-b flex items-center justify-between text-xs transition-colors ${currentSubStrip} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function AdminCardContent({ children, className = "", ...props }) {
  return (
    <div className={`p-5 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function AdminCardFooter({ children, className = "", ...props }) {
  const { adminTheme } = useAdminTheme();

  const themeFooterStyles = {
    zinc: "bg-zinc-50/60 border-zinc-100 text-zinc-600",
    dark: "bg-[#202025] border-zinc-800 text-zinc-400",
  };

  const footerClass = themeFooterStyles[adminTheme] || themeFooterStyles.zinc;

  return (
    <div
      className={`px-5 py-3 border-t flex items-center justify-between gap-3 ${footerClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
