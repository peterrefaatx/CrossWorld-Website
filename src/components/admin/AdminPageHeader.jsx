import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export function AdminPageHeader({
  title,
  description,
  breadcrumbs = [],
  actions,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1 ${className}`}
    >
      <div className="space-y-1 min-w-0">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            {breadcrumbs.map((b, i) => (
              <React.Fragment key={i}>
                {i > 0 && <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" />}
                {b.path ? (
                  <Link
                    to={b.path}
                    className="hover:text-slate-700 transition-colors"
                  >
                    {b.label}
                  </Link>
                ) : (
                  <span className="text-slate-600 font-medium">{b.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
          {title}
        </h1>

        {description && (
          <p className="text-xs text-slate-500 font-normal">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 flex-wrap">
          {actions}
        </div>
      )}
    </div>
  );
}
