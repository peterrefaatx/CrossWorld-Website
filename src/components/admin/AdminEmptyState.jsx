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
        <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800/90 border border-zinc-200/80 dark:border-zinc-700/80 flex items-center justify-center mb-3 text-zinc-400 dark:text-zinc-500">
          <Icon className="w-5 h-5" />
        </div>
      )}

      {title && (
        <h4 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 tracking-tight mb-1">
          {title}
        </h4>
      )}

      {description && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mb-4">
          {description}
        </p>
      )}

      {action && <div>{action}</div>}
    </div>
  );
}
