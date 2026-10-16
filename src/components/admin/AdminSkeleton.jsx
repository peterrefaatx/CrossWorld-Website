import React from "react";

export function AdminSkeleton({ className = "" }) {
  return (
    <div
      className={`bg-zinc-200/70 dark:bg-zinc-800/80 rounded animate-pulse ${className}`}
    />
  );
}

export function AdminTableSkeleton({ rows = 5, columns = 4 }) {
  return (
    <div className="p-4 space-y-3">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-4 py-2">
          {Array.from({ length: columns }).map((_, c) => (
            <div
              key={c}
              className={`h-3.5 bg-zinc-200/70 dark:bg-zinc-800/80 rounded animate-pulse ${
                c === 0 ? "w-1/3" : c === columns - 1 ? "w-16 ml-auto" : "flex-1"
              }`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function AdminCardSkeleton({ rows = 3 }) {
  return (
    <div className="p-5 space-y-3">
      <div className="h-4 bg-zinc-200/70 dark:bg-zinc-800/80 rounded w-1/4 animate-pulse mb-4" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-3 bg-zinc-200/70 dark:bg-zinc-800/80 rounded animate-pulse" />
      ))}
    </div>
  );
}
