import React from "react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export function AdminCard({ children, className = "", ...props }) {
  const { adminTheme } = useAdminTheme();

  const themeCardStyles = {
    zinc: "bg-white border-zinc-200/90 shadow-[0_1px_3px_rgba(24,24,27,0.04),0_0_0_1px_rgba(24,24,27,0.02)]",
    dark: "bg-[#121214] border-zinc-800 shadow-[0_1px_3px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.04)]",
  };

  const currentStyle = themeCardStyles[adminTheme] || themeCardStyles.zinc;

  return (
    <div
      className={`border rounded-xl overflow-hidden transition-colors ${currentStyle} ${className}`}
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
      border: "border-zinc-800",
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
    dark: "bg-zinc-900/60 border-zinc-800 text-zinc-400",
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
