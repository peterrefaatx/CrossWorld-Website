import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Menu, ExternalLink, LogOut, ChevronRight } from "lucide-react";
import { adminNavItems } from "./AdminSidebar";

export function AdminTopbar({ onOpenMobile, onToggleSidebar, _user, onLogout }) {
  const location = useLocation();
  const { t } = useTranslation();

  // Find active nav item for breadcrumb
  const currentItem = adminNavItems.find((item) =>
    item.exact
      ? location.pathname === item.path
      : location.pathname.startsWith(item.path)
  );

  return (
    <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Sidebar Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar || onOpenMobile}
          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
        >
          <Menu className="w-4 h-4" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
          <Link
            to="/islamworld"
            className="text-slate-400 hover:text-slate-700 transition-colors font-medium hidden sm:inline"
          >
            Admin
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 hidden sm:inline" />
          <span className="text-slate-900 font-semibold truncate">
            {currentItem ? t(`admin.${currentItem.key}`, currentItem.label) : "Overview"}
          </span>
        </nav>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 transition-colors"
          title="Open website in new tab"
        >
          <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden sm:inline">View Site</span>
        </Link>

        <button
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-transparent transition-colors"
          title={t("admin.logout", "Logout")}
        >
          <LogOut className="w-3.5 h-3.5 text-slate-400 hover:text-rose-600" />
          <span className="hidden sm:inline">{t("admin.logout", "Logout")}</span>
        </button>
      </div>
    </header>
  );
}
