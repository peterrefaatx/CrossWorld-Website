import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export function AdminPageHeader({
  title,
  description,
  breadcrumbs = [],
  actions,
  className = "",
}) {
  const { adminTheme } = useAdminTheme();

  const themeStyles = {
    zinc: {
      title: "text-zinc-900",
      desc: "text-zinc-500",
      crumbSlash: "text-zinc-300",
      crumbActive: "text-zinc-700",
      crumbLink: "hover:text-zinc-900",
    },
    dark: {
      title: "text-zinc-100",
      desc: "text-zinc-400",
      crumbSlash: "text-zinc-700",
      crumbActive: "text-zinc-300",
      crumbLink: "hover:text-zinc-100",
    },
  };

  const th = themeStyles[adminTheme] || themeStyles.zinc;

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1 ${className}`}
    >
      <div className="space-y-1 min-w-0">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-400 mb-1">
            {breadcrumbs.map((b, i) => (
              <React.Fragment key={i}>
                {i > 0 && <ChevronRight className={`w-3 h-3 shrink-0 ${th.crumbSlash}`} />}
                {b.path ? (
                  <Link
                    to={b.path}
                    className={`transition-colors ${th.crumbLink}`}
                  >
                    {b.label}
                  </Link>
                ) : (
                  <span className={`font-medium ${th.crumbActive}`}>{b.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        <h1 className={`text-lg sm:text-xl font-semibold tracking-tight ${th.title}`}>
          {title}
        </h1>

        {description && (
          <p className={`text-xs font-normal leading-relaxed ${th.desc}`}>
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2 w-full sm:w-auto justify-start sm:justify-end shrink-0 flex-wrap pt-1 sm:pt-0">
          {actions}
        </div>
      )}
    </div>
  );
}
