import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ExternalLink, LogOut, ChevronRight, Sun, Moon, Keyboard, Menu } from "lucide-react";
import { adminNavItems } from "./AdminSidebar";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export function AdminTopbar({ onOpenMobile, onToggleSidebar, onOpenShortcuts, _user, onLogout }) {
  const location = useLocation();
  const { t } = useTranslation();
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();

  // Find active nav item for breadcrumb
  const currentItem = adminNavItems.find((item) =>
    item.exact
      ? location.pathname === item.path
      : location.pathname.startsWith(item.path)
  );

  const topbarThemeStyles = {
    zinc: {
      header: "bg-white/95 border-b border-zinc-200/80 text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
      switcherTrack: "bg-zinc-100/80 border border-zinc-200/70 p-0.5 rounded-xl",
      btnBorder: "border border-zinc-200/80 hover:border-zinc-300 text-zinc-700 hover:text-zinc-900 hover:bg-zinc-50 rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
      crumbText: "text-zinc-900",
      crumbMuted: "text-zinc-400 hover:text-zinc-700",
      crumbSlash: "text-zinc-300",
      toggleBtn: "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100",
    },
    dark: {
      header: "bg-[#18181c]/95 border-b border-zinc-800/90 text-zinc-100 shadow-[0_1px_3px_rgba(0,0,0,0.4)]",
      switcherTrack: "bg-[#1f1f26] border border-zinc-800 p-0.5 rounded-xl",
      btnBorder: "border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white hover:bg-[#222228] rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.2)]",
      crumbText: "text-zinc-100",
      crumbMuted: "text-zinc-400 hover:text-zinc-200",
      crumbSlash: "text-zinc-600",
      toggleBtn: "text-zinc-400 hover:text-zinc-100 hover:bg-[#222228]",
    },
  };
  const tb = topbarThemeStyles[adminTheme] || topbarThemeStyles.zinc;

  return (
    <header className={`sticky top-0 z-30 h-14 backdrop-blur-xs border-b px-3 sm:px-6 flex items-center justify-between gap-3 sm:gap-4 transition-colors ${tb.header}`}>
      {/* Left: Hamburger (mobile), Logo & Breadcrumbs */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Mobile menu toggle drawer trigger - High-responsiveness 44x44 touch target */}
        <button
          type="button"
          onClick={onOpenMobile}
          className={`w-11 h-11 min-w-[44px] min-h-[44px] -ml-2 rounded-xl lg:hidden flex items-center justify-center transition-all cursor-pointer active:scale-95 touch-manipulation select-none shrink-0 ${
            isDark
              ? "text-zinc-300 hover:text-white hover:bg-[#272730] active:bg-[#2f2f3a]"
              : "text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 active:bg-zinc-200"
          }`}
          title="Open Menu"
          aria-label="Open mobile navigation menu"
        >
          <Menu className="w-5 h-5 shrink-0" />
        </button>

        {/* Logo in header next to breadcrumbs at the left */}
        <Link
          to="/islamworld"
          className="flex items-center shrink-0 pr-0.5 sm:pr-1 transition-opacity hover:opacity-85"
          title="CrossWorld Admin"
        >
          <img
            src={isDark ? "/images/logofooterdark.svg" : "/images/logofooter.svg"}
            alt="CrossWorld"
            className="h-5 sm:h-6 w-auto object-contain"
          />
        </Link>

        <span className={`text-xs ${tb.crumbSlash} hidden sm:inline`}>/</span>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs min-w-0">
          <Link
            to="/islamworld"
            className={`transition-colors font-medium hidden sm:inline ${tb.crumbMuted}`}
          >
            Admin
          </Link>
          <ChevronRight className={`w-3.5 h-3.5 hidden sm:inline ${tb.crumbSlash}`} />
          <span className={`font-semibold truncate text-xs sm:text-xs ${tb.crumbText}`}>
            {currentItem ? t(`admin.${currentItem.key}`, currentItem.label) : "Overview"}
          </span>
        </nav>
      </div>

      {/* Right: Theme Switcher & Actions */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Compact Icon-Only Linear Zinc & Matte Black Switcher */}
        <div
          className={`flex items-center p-0.5 rounded-lg border text-xs transition-colors ${tb.switcherTrack}`}
          role="group"
          aria-label="Admin theme mode switcher"
        >
          <button
            type="button"
            onClick={() => setAdminTheme("zinc")}
            className={`p-1.5 rounded-md transition-all flex items-center justify-center cursor-pointer ${
              !isDark
                ? "bg-white text-zinc-900 shadow-[0_1px_2px_rgba(24,24,27,0.06)]"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
            title="Linear Zinc Light Theme"
            aria-label="Linear Zinc Light Theme"
          >
            <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setAdminTheme("dark")}
            className={`p-1.5 rounded-md transition-all flex items-center justify-center cursor-pointer ${
              isDark
                ? "bg-zinc-800 text-zinc-100 shadow-[0_1px_2px_rgba(0,0,0,0.5)] border border-zinc-700/60"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
            title="Matte Black Dark Theme"
            aria-label="Matte Black Dark Theme"
          >
            <Moon className="w-3.5 h-3.5 text-zinc-300 shrink-0" />
          </button>
        </div>

        {/* Keyboard Shortcuts Trigger */}
        <button
          type="button"
          onClick={onOpenShortcuts}
          className={`p-1.5 rounded-md border ${tb.btnBorder} transition-colors cursor-pointer hidden sm:flex items-center gap-1.5`}
          title="Keyboard shortcuts (?)"
          aria-label="Keyboard shortcuts"
        >
          <Keyboard className="w-3.5 h-3.5 opacity-80" />
          <kbd className="text-[10px] font-mono opacity-60">?</kbd>
        </button>

        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md border ${tb.btnBorder} transition-colors`}
          title="Open website in new tab"
        >
          <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          <span className="hidden sm:inline">View Site</span>
        </Link>

        <button
          onClick={onLogout}
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
            isDark
              ? "text-zinc-400 hover:text-rose-400 hover:bg-rose-950/40"
              : "text-zinc-600 hover:text-rose-600 hover:bg-rose-50"
          }`}
          title={t("admin.logout", "Logout")}
        >
          <LogOut className="w-3.5 h-3.5 opacity-70 hover:opacity-100" />
          <span className="hidden sm:inline">{t("admin.logout", "Logout")}</span>
        </button>
      </div>
    </header>
  );
}
