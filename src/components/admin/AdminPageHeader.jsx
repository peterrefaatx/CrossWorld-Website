import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export function AdminPageHeader({
  title,
  _description,
  breadcrumbs = [],
  actions,
  className = "",
}) {
  if (!title && !breadcrumbs.length && !actions) return null;

  return (
    <div
      className={`flex items-center justify-between gap-3 pb-1 flex-wrap ${className}`}
    >
      {(breadcrumbs.length > 0 || title) && (
        <div className="min-w-0">
          {breadcrumbs.length > 0 && (
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-[#5F6368] dark:text-[#9AA0A6] mb-1 font-gsc"
            >
              {breadcrumbs.map((b, i) => (
                <React.Fragment key={i}>
                  {i > 0 && (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#DADCE0] dark:text-[#5F6368]" />
                  )}
                  {b.path ? (
                    <Link
                      to={b.path}
                      className="hover:text-[#1A73E8] dark:hover:text-[#8AB4F8] transition-colors"
                    >
                      {b.label}
                    </Link>
                  ) : (
                    <span className="font-medium text-[#202124] dark:text-[#E8EAED]">
                      {b.label}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          )}

          {title && (
            <h1 className="text-xl sm:text-[22px] font-medium tracking-tight text-[#202124] dark:text-[#E8EAED] font-gsc leading-tight">
              {title}
            </h1>
          )}
        </div>
      )}

      {actions && (
        <div className="flex items-center gap-2 shrink-0 ml-auto">
          {actions}
        </div>
      )}
    </div>
  );
}
