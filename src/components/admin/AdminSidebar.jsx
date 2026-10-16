import React, { useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  Newspaper,
  MessageSquare,
  Mail,
  FileText,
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

const navGroups = [
  { key: "overview", label: "Overview" },
  { key: "operations", label: "Operations" },
  { key: "content", label: "Content" },
  { key: "system", label: "System" },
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
      border: "border-zinc-200",
      headerBorder: "border-zinc-100",
      groupTitle: "text-zinc-400",
      activeBg: "bg-zinc-100 text-zinc-900 font-semibold shadow-2xs",
      activeIcon: "text-zinc-900",
      dot: "bg-zinc-900",
      hover: "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50",
      badge: "text-zinc-500 bg-zinc-100 border-zinc-200/80",
      userCard: "bg-zinc-50 border-zinc-100",
      userAvatar: "bg-white border-zinc-200 text-zinc-800",
      userName: "text-zinc-900",
      userSub: "text-zinc-400",
      footerBorder: "border-zinc-100",
      collapseBtn: "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100",
      closeBtn: "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100",
    },
    dark: {
      bg: "bg-[#09090B]",
      border: "border-zinc-800/80",
      headerBorder: "border-zinc-800/80",
      groupTitle: "text-zinc-500",
      activeBg: "bg-zinc-800 text-zinc-100 font-semibold border border-zinc-700/60 shadow-xs",
      activeIcon: "text-zinc-100",
      dot: "bg-zinc-200",
      hover: "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/60",
      badge: "text-zinc-400 bg-zinc-800/90 border-zinc-700/80",
      userCard: "bg-zinc-900/80 border-zinc-800",
      userAvatar: "bg-zinc-800 border-zinc-700 text-zinc-100",
      userName: "text-zinc-100",
      userSub: "text-zinc-400",
      footerBorder: "border-zinc-800/80",
      collapseBtn: "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900",
      closeBtn: "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900",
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
  const handleNavClick = (e) => {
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
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-[2px] lg:hidden animate-in fade-in duration-150"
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
          if (isCollapsed) {
            if (onOpen) onOpen();
            else if (onToggleCollapse) onToggleCollapse();
          }
        }}
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col ${th.bg} border-r ${th.border} transition-all duration-200 ease-out ${
          isCollapsed ? "lg:w-14 cursor-pointer" : "lg:w-60 shadow-2xl"
        } w-64 max-w-[85vw] lg:max-w-none ${
          mobileOpen
            ? "translate-x-0 shadow-lg"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Sidebar Header (Logo moved to topbar next to breadcrumbs) */}
        <div className={`h-14 px-3.5 flex items-center justify-between border-b ${th.headerBorder} shrink-0`}>
          {!isCollapsed ? (
            <div className="flex items-center justify-between w-full">
              <span className={`text-[11px] font-semibold tracking-wider uppercase ${th.groupTitle}`}>
                Menu
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onClose) onClose();
                  else if (onToggleCollapse) onToggleCollapse();
                }}
                className={`p-1 rounded-md transition-colors ${th.collapseBtn} cursor-pointer`}
                title="Collapse sidebar"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="w-full flex items-center justify-center">
              <ChevronRight className="w-4 h-4 text-zinc-400 opacity-60 group-hover:opacity-100" />
            </div>
          )}

          {/* Mobile close button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onCloseMobile) onCloseMobile();
            }}
            className={`p-1 rounded-md transition-colors lg:hidden ${th.closeBtn} cursor-pointer`}
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 px-2.5 py-4 overflow-y-auto space-y-5">
          {navGroups.map((group) => {
            const groupItems = filteredItems.filter(
              (item) => item.group === group.key
            );
            if (!groupItems.length) return null;

            return (
              <div key={group.key} className="space-y-1">
                {!isCollapsed ? (
                  <div className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 pb-1 ${th.groupTitle}`}>
                    {group.label}
                  </div>
                ) : (
                  <div className={`h-px my-2 mx-1 ${th.border}`} />
                )}

                {groupItems.map((item) => {
                  const active = isActive(item);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={handleNavClick}
                      title={isCollapsed ? item.label : undefined}
                      className={`group flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                        isCollapsed ? "justify-center" : ""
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

                      {!isCollapsed && (
                        <span className="truncate flex-1">
                          {t(`admin.${item.key}`, item.label)}
                        </span>
                      )}

                      {!isCollapsed && active && (
                        <span className={`w-1.5 h-1.5 rounded-full ${th.dot} shrink-0`} />
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* User Card & Collapse Toggle at Bottom */}
        <div className={`p-2 border-t ${th.footerBorder} shrink-0 space-y-1`}>
          {isCollapsed ? (
            /* When sidebar collapsed show the logout button instead of the avatar */
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onLogout();
              }}
              className={`w-9 h-9 mx-auto rounded-lg flex items-center justify-center transition-colors cursor-pointer text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 ${th.userCard}`}
              title={t("admin.logout", "Logout")}
              aria-label={t("admin.logout", "Logout")}
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <div className={`flex items-center gap-2.5 p-2 rounded-md border ${th.userCard}`}>
              <div className={`w-7 h-7 rounded-full border text-xs font-semibold flex items-center justify-center shrink-0 uppercase ${th.userAvatar}`}>
                {String(user?.full_name || user?.email || "A").slice(0, 1)}
              </div>

              <div className="min-w-0 flex-1">
                <div className={`text-xs font-semibold truncate ${th.userName}`}>
                  {user?.full_name || "Administrator"}
                </div>
                <div className={`text-[10px] truncate ${th.userSub}`}>
                  {user?.role === "admin" ? "Admin" : "Editor"}
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onLogout();
                }}
                className="p-1.5 rounded text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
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
            className={`w-full hidden lg:flex items-center justify-center py-1.5 rounded-md transition-colors text-xs cursor-pointer ${th.collapseBtn}`}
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
