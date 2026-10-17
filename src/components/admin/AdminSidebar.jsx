import React, { useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  Newspaper,
  MessageSquare,
  Mail,
  FileText,
  Send,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export const adminNavItems = [
  {
    key: "dashboard",
    label: "Dashboard",
    path: "/islamworld",
    icon: LayoutDashboard,
    exact: true,
    group: "overview",
    roles: ["admin", "editor"],
  },
  {
    key: "submissions",
    label: "Submissions",
    path: "/islamworld/submissions",
    icon: Mail,
    group: "operations",
    roles: ["admin", "editor"],
  },
  {
    key: "campaigns",
    label: "Emails",
    path: "/islamworld/campaigns",
    icon: Send,
    group: "operations",
    roles: ["admin", "editor"],
  },
  {
    key: "invoices",
    label: "Invoices",
    path: "/islamworld/invoices",
    icon: FileText,
    group: "operations",
    roles: ["admin", "editor"],
  },
  {
    key: "articles",
    label: "Articles",
    path: "/islamworld/articles",
    icon: Newspaper,
    group: "content",
    roles: ["admin", "editor"],
  },
  {
    key: "testimonials",
    label: "Testimonials",
    path: "/islamworld/testimonials",
    icon: MessageSquare,
    group: "content",
    roles: ["admin"],
  },
  {
    key: "settings",
    label: "Settings",
    path: "/islamworld/settings",
    icon: Settings,
    group: "system",
    roles: ["admin", "editor"],
  },
];


export function AdminSidebar({
  isCollapsed,
  onToggleCollapse,
  onOpen,
  onClose,
  mobileOpen,
  onCloseMobile,
  user,
  onLogout,
}) {
  const location = useLocation();
  const { t } = useTranslation();
  const { adminTheme } = useAdminTheme();
  const sidebarRef = useRef(null);

  const themeClasses = {
    zinc: {
      bg: "bg-white",
      border: "border-zinc-200/80",
      headerBorder: "border-zinc-100",
      activeBg: "bg-zinc-100 text-zinc-900 font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.04),0_0_0_1px_rgba(0,0,0,0.03)]",
      activeIcon: "text-zinc-900",
      dot: "bg-zinc-900",
      hover: "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50/80",
      badge: "text-zinc-500 bg-zinc-100 border-zinc-200/80",
      userCard: "bg-zinc-50/70 border-zinc-200/80",
      userAvatar: "bg-zinc-100 border-zinc-200/80 text-zinc-700 shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
      userName: "text-zinc-900",
      userSub: "text-zinc-400",
      footerBorder: "border-zinc-100",
      collapseBtn: "text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100",
      closeBtn: "text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100",
      flyoutShadow: "shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_12px_32px_-8px_rgba(0,0,0,0.12),0_24px_48px_-12px_rgba(0,0,0,0.14)]",
    },
    dark: {
      bg: "bg-[#18181c]",
      border: "border-zinc-800/90",
      headerBorder: "border-zinc-800/90",
      activeBg: "bg-[#272730] text-zinc-100 font-semibold border border-zinc-700/60 shadow-[0_1px_2px_rgba(0,0,0,0.4)]",
      activeIcon: "text-zinc-100",
      dot: "bg-zinc-200",
      hover: "text-zinc-400 hover:text-zinc-100 hover:bg-[#222228]",
      badge: "text-zinc-400 bg-[#272730] border-zinc-700/80",
      userCard: "bg-[#1f1f26] border-zinc-800",
      userAvatar: "bg-[#272730] border-zinc-700 text-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.4)]",
      userName: "text-zinc-100",
      userSub: "text-zinc-400",
      footerBorder: "border-zinc-800/90",
      collapseBtn: "text-zinc-400 hover:text-zinc-100 hover:bg-[#222228]",
      closeBtn: "text-zinc-400 hover:text-zinc-100 hover:bg-[#222228]",
      flyoutShadow: "shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_16px_40px_-8px_rgba(0,0,0,0.7)]",
    },
  };
  const th = themeClasses[adminTheme] || themeClasses.zinc;

  const isActive = (item) =>
    item.exact
      ? location.pathname === item.path
      : location.pathname.startsWith(item.path);

  const filteredItems = adminNavItems.filter(
    (item) => !item.roles || item.roles.includes(user?.role)
  );

  // Close sidebar on click outside or Escape key
  useEffect(() => {
    if (isCollapsed && !mobileOpen) return;

    const handlePointerDown = (e) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        if (!isCollapsed && onClose) onClose();
        if (mobileOpen && onCloseMobile) onCloseMobile();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (!isCollapsed && onClose) onClose();
        if (mobileOpen && onCloseMobile) onCloseMobile();
      }
    };

    const timer = setTimeout(() => {
      document.addEventListener("pointerdown", handlePointerDown);
      window.addEventListener("keydown", handleKeyDown);
    }, 50);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCollapsed, mobileOpen, onClose, onCloseMobile]);

  // When clicking any navigation item:
  // - If collapsed: open sidebar first (do not navigate yet)
  // - If open: redirect to route and close sidebar
  // On mobile drawer, always render fully expanded with labels and clean targets
  const isExpandedVisual = !isCollapsed || mobileOpen;
  const isCollapsedVisual = isCollapsed && !mobileOpen;

  // When clicking any navigation item:
  // - If on mobile drawer: navigate immediately and close drawer
  // - If desktop collapsed: expand sidebar
  // - If desktop open: redirect and close/collapse if requested
  const handleNavClick = (e) => {
    if (mobileOpen || (typeof window !== "undefined" && window.innerWidth < 1024)) {
      if (onCloseMobile) onCloseMobile();
      return;
    }

    if (isCollapsed) {
      e.preventDefault();
      e.stopPropagation();
      if (onOpen) onOpen();
      else if (onToggleCollapse) onToggleCollapse();
      return;
    }

    if (onClose) onClose();
    else if (onToggleCollapse) onToggleCollapse();
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden animate-in fade-in duration-150"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Desktop Overlay Backdrop when sidebar is expanded */}
      {!isCollapsed && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/20 backdrop-blur-[1px] hidden lg:block animate-in fade-in duration-150"
          onClick={() => {
            if (onClose) onClose();
            else if (onToggleCollapse) onToggleCollapse();
          }}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        ref={sidebarRef}
        onClick={() => {
          if (isCollapsed && !mobileOpen) {
            if (onOpen) onOpen();
            else if (onToggleCollapse) onToggleCollapse();
          }
        }}
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col ${th.bg} border-r ${th.border} transition-all duration-200 ease-out ${
          isCollapsed ? "lg:w-14 cursor-pointer" : `lg:w-60 ${th.flyoutShadow}`
        } w-72 max-w-[85vw] lg:max-w-none ${
          mobileOpen
            ? `translate-x-0 ${th.flyoutShadow}`
            : "-translate-x-full lg:translate-x-0 pointer-events-none lg:pointer-events-auto"
        }`}
      >
        {/* Sidebar Header */}
        <div className={`h-14 px-3.5 flex items-center justify-between border-b ${th.headerBorder} shrink-0`}>
          {isExpandedVisual ? (
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                Navigation
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (mobileOpen && onCloseMobile) onCloseMobile();
                  else if (onClose) onClose();
                  else if (onToggleCollapse) onToggleCollapse();
                }}
                className={`p-1.5 rounded-lg transition-colors ${th.collapseBtn} cursor-pointer`}
                title={mobileOpen ? "Close menu" : "Collapse sidebar"}
                aria-label={mobileOpen ? "Close menu" : "Collapse sidebar"}
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
            </div>
          ) : (
            <div className="w-full flex items-center justify-center">
              <ChevronRight className="w-4 h-4 text-zinc-400 opacity-60 group-hover:opacity-100" />
            </div>
          )}
        </div>

        {/* Navigation List - Continuous Unified Stream (No Group Titles) */}
        <nav className="flex-1 px-2.5 py-3.5 overflow-y-auto space-y-1">
          {filteredItems.map((item) => {
            const active = isActive(item);
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={handleNavClick}
                title={isCollapsedVisual ? item.label : undefined}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 ${
                  isCollapsedVisual ? "justify-center px-0" : ""
                } ${
                  active
                    ? th.activeBg
                    : th.hover
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    active ? th.activeIcon : "opacity-60 group-hover:opacity-100"
                  }`}
                  strokeWidth={active ? 2 : 1.75}
                />

                {isExpandedVisual && (
                  <span className="truncate flex-1">
                    {t(`admin.${item.key}`, item.label)}
                  </span>
                )}

                {isExpandedVisual && active && (
                  <span className={`w-1.5 h-1.5 rounded-full ${th.dot} shrink-0`} />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Card & Collapse Toggle at Bottom */}
        <div className={`p-2.5 border-t ${th.footerBorder} shrink-0 space-y-1.5`}>
          {isCollapsedVisual ? (
            /* When sidebar collapsed show the logout button instead of the avatar */
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onLogout();
              }}
              className="w-9 h-9 mx-auto rounded-xl flex items-center justify-center transition-colors cursor-pointer text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent hover:border-rose-200 dark:hover:border-rose-900/60"
              title={t("admin.logout", "Logout")}
              aria-label={t("admin.logout", "Logout")}
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <div className={`flex items-center gap-2.5 p-2 rounded-2xl border transition-all ${th.userCard}`}>
              <div className={`w-8 h-8 rounded-full border text-xs font-mono font-semibold flex items-center justify-center shrink-0 uppercase shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${th.userAvatar}`}>
                {String(user?.full_name || user?.email || "A").slice(0, 1)}
              </div>

              <div className="min-w-0 flex-1">
                <div className={`text-xs font-semibold truncate ${th.userName}`}>
                  {user?.full_name || "Administrator"}
                </div>
                <div className={`text-[10px] font-semibold tracking-[0.22em] truncate uppercase ${th.userSub}`}>
                  {user?.role === "admin" ? "Admin" : "Editor"}
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onLogout();
                }}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                title={t("admin.logout", "Logout")}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Desktop Collapse / Expand Toggle Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (isCollapsed) {
                if (onOpen) onOpen();
                else if (onToggleCollapse) onToggleCollapse();
              } else {
                if (onClose) onClose();
                else if (onToggleCollapse) onToggleCollapse();
              }
            }}
            className={`w-full hidden lg:flex items-center justify-center py-1.5 rounded-lg transition-colors text-xs cursor-pointer ${th.collapseBtn}`}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <div className="flex items-center gap-1.5 text-[11px] font-medium">
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Collapse</span>
              </div>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
