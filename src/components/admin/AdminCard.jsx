import React from "react";

export function AdminCard({ children, className = "", ...props }) {
  return (
    <div
      className={`bg-white border border-slate-200 rounded-lg overflow-hidden ${className}`}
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
  return (
    <div
      className={`px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-4 ${className}`}
      {...props}
    >
      {title || description ? (
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && <Icon className="w-4 h-4 text-slate-500 shrink-0" />}
          <div className="min-w-0">
            {title && (
              <h3 className="text-sm font-semibold text-slate-900 tracking-tight truncate">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-xs text-slate-500 mt-0.5 truncate">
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
  return (
    <div
      className={`px-5 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between gap-3 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
