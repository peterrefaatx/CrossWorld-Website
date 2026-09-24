import React from "react";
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
  mobileOpen,
  onCloseMobile,
  user,
  onLogout,
}) {
  const location = useLocation();
  const { t } = useTranslation();

  const isActive = (item) =>
    item.exact
      ? location.pathname === item.path
      : location.pathname.startsWith(item.path);

  const filteredItems = adminNavItems.filter(
    (item) => !item.roles || item.roles.includes(user?.role)
  );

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

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-white border-r border-slate-200 transition-all duration-200 ease-out ${
          isCollapsed ? "lg:w-14" : "lg:w-60"
        } w-64 max-w-[85vw] lg:max-w-none ${
          mobileOpen
            ? "translate-x-0 shadow-lg"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-slate-100 shrink-0">
          <Link
            to="/islamworld"
            className="flex items-center gap-2.5 overflow-hidden"
            title="CrossWorld Admin"
          >
            <img
              src="/images/logofooter.svg"
              alt="CrossWorld"
              className="h-6 w-auto object-contain shrink-0"
            />
            {!isCollapsed && (
              <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 border border-slate-200/80 px-1.5 py-0.5 rounded tracking-wider uppercase">
                Admin
              </span>
            )}
          </Link>

          {/* Mobile close button */}
          <button
            onClick={onCloseMobile}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors lg:hidden"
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
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-2.5 pb-1">
                    {group.label}
                  </div>
                ) : (
                  <div className="h-px bg-slate-100 my-2 mx-1" />
                )}

                {groupItems.map((item) => {
                  const active = isActive(item);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onCloseMobile}
                      title={isCollapsed ? item.label : undefined}
                      className={`group flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium transition-colors ${
                        isCollapsed ? "justify-center" : ""
                      } ${
                        active
                          ? "bg-slate-100 text-slate-900 font-semibold"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          active ? "text-[#032C48]" : "text-slate-400 group-hover:text-slate-600"
                        }`}
                        strokeWidth={active ? 2 : 1.75}
                      />

                      {!isCollapsed && (
                        <span className="truncate flex-1">
                          {t(`admin.${item.key}`, item.label)}
                        </span>
                      )}

                      {!isCollapsed && active && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#032C48] shrink-0" />
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* User Card & Collapse Toggle at Bottom */}
        <div className="p-2 border-t border-slate-100 shrink-0 space-y-1">
          {/* User Info */}
          <div
            className={`flex items-center gap-2.5 p-2 rounded-md bg-slate-50 border border-slate-100 ${
              isCollapsed ? "justify-center" : ""
            }`}
          >
            <div className="w-7 h-7 rounded-md bg-white border border-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center shrink-0 uppercase">
              {String(user?.full_name || user?.email || "A").slice(0, 1)}
            </div>

            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-900 truncate">
                  {user?.full_name || "Administrator"}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {user?.role === "admin" ? "Admin" : "Editor"}
                </div>
              </div>
            )}

            {!isCollapsed && (
              <button
                onClick={onLogout}
                className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title={t("admin.logout", "Logout")}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Desktop Collapse / Expand Toggle Button */}
          <button
            onClick={onToggleCollapse}
            className="w-full hidden lg:flex items-center justify-center py-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors text-xs"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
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
