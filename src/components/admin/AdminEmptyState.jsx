import React from "react";

export function AdminEmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}
    >
      {Icon && (
        <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200/80 flex items-center justify-center mb-3 text-slate-400">
          <Icon className="w-5 h-5" />
        </div>
      )}

      {title && (
        <h4 className="text-sm font-semibold text-slate-800 tracking-tight mb-1">
          {title}
        </h4>
      )}

      {description && (
        <p className="text-xs text-slate-500 max-w-sm mb-4">
          {description}
        </p>
      )}

      {action && <div>{action}</div>}
    </div>
  );
}
