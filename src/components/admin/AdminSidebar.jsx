import React, { useState, useRef, useEffect } from "react";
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
  ChevronDown,
  Globe,
  Check,
  Plus,
  Shield,
  X,
} from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export const adminNavItems = [
  {
    key: "dashboard",
    label: "Overview",
    path: "/islamworld",
    icon: LayoutDashboard,
    exact: true,
    group: "overview",
    roles: ["admin", "editor"],
  },
  {
    key: "articles",
    label: "Articles",
    path: "/islamworld/articles",
    icon: Newspaper,
    group: "indexing",
    roles: ["admin", "editor"],
  },
  {
    key: "testimonials",
    label: "Testimonials",
    path: "/islamworld/testimonials",
    icon: MessageSquare,
    group: "indexing",
    roles: ["admin"],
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
    label: "Email Campaigns",
    path: "/islamworld/campaigns",
    icon: Send,
    group: "operations",
    roles: ["admin", "editor"],
  },
  {
    key: "invoices",
    label: "Invoice Generator",
    path: "/islamworld/invoices",
    icon: FileText,
    group: "operations",
    roles: ["admin", "editor"],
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
  const { isDark } = useAdminTheme();
  const sidebarRef = useRef(null);
  const [propertyDropdownOpen, setPropertyDropdownOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState("crossworldspain.com");
  const propertyRef = useRef(null);

  // Close property dropdown when clicking outside
  useEffect(() => {
    if (!propertyDropdownOpen) return;
    const handlePointerDown = (e) => {
      if (propertyRef.current && !propertyRef.current.contains(e.target)) {
        setPropertyDropdownOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [propertyDropdownOpen]);

  // Handle escape key on mobile drawer
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && onCloseMobile) onCloseMobile();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const isActive = (item) =>
    item.exact
      ? location.pathname === item.path
      : location.pathname.startsWith(item.path);

  const filteredItems = adminNavItems.filter(
    (item) => !item.roles || item.roles.includes(user?.role)
  );

  const isExpandedVisual = !isCollapsed || mobileOpen;
  const isCollapsedVisual = isCollapsed && !mobileOpen;

  const handleNavClick = () => {
    if (mobileOpen && onCloseMobile) {
      onCloseMobile();
    }
  };

  // Group items by category for Google Search Console sidebar sections
  const overviewItem = filteredItems.find((i) => i.group === "overview");
  const indexingItems = filteredItems.filter((i) => i.group === "indexing");
  const operationItems = filteredItems.filter((i) => i.group === "operations");
  const systemItems = filteredItems.filter((i) => i.group === "system");

  const renderNavItem = (item) => {
    const active = isActive(item);
    const Icon = item.icon;

    return (
      <Link
        key={item.path}
        to={item.path}
        onClick={handleNavClick}
        title={isCollapsedVisual ? item.label : undefined}
        className={`group flex items-center gap-3.5 px-3 py-2 transition-all duration-150 select-none ${
          isCollapsedVisual
            ? "justify-center rounded-xl mx-1"
            : "rounded-r-full mr-2 text-[13px]"
        } ${
          active
            ? "bg-[#D3E3FD] dark:bg-[#004A77] text-[#041E49] dark:text-[#C2E7FF] font-semibold"
            : "text-[#5F6368] dark:text-[#9AA0A6] font-medium hover:bg-[#E1E8F5] dark:hover:bg-[#202124] hover:text-[#202124] dark:hover:text-[#E8EAED]"
        }`}
      >
        <Icon
          className={`w-[18px] h-[18px] shrink-0 transition-colors ${
            active
              ? "text-[#041E49] dark:text-[#C2E7FF]"
              : "text-[#5F6368] dark:text-[#9AA0A6] group-hover:text-[#202124] dark:group-hover:text-[#E8EAED]"
          }`}
          strokeWidth={active ? 2.3 : 2}
        />

        {isExpandedVisual && (
          <span className={`truncate flex-1 font-gsc ${active ? "font-semibold" : "font-medium"}`}>
            {item.label}
          </span>
        )}
      </Link>
    );
  };

  return (
    <>
      {/* Mobile Drawer Overlay Backdrop (< lg screens, clipped under header) */}
      {mobileOpen && (
        <div
          className="fixed top-16 inset-x-0 bottom-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden animate-in fade-in duration-200"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* ── Admin Left Sidebar (Starts strictly under header at top-16, matching layout background) ── */}
      <aside
        ref={sidebarRef}
        className={`fixed top-16 bottom-0 left-0 z-40 flex flex-col bg-[#F0F4F9] dark:bg-[#131314] border-0 shadow-none transition-all duration-200 ease-out select-none ${
          isCollapsed ? "lg:w-16" : "lg:w-64"
        } w-72 max-w-[85vw] lg:max-w-none ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* ── Top Live Site Indicator (Property Selector Lookalike) ── */}
        {isExpandedVisual ? (
          <div className="p-3 pb-2 shrink-0">
            <a
              href="https://crossworldspain.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-white dark:bg-[#1E1F20] text-[#202124] dark:text-[#E8EAED] hover:bg-white/80 dark:hover:bg-[#252729] transition-colors border-0 shadow-none"
              title="Open crossworldspain.com"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-5 h-5 rounded-full bg-[#1A73E8] flex items-center justify-center shrink-0">
                  <Globe className="w-3 h-3 text-white" />
                </div>
                <span className="text-xs font-semibold truncate font-gsc">
                  crossworldspain.com
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0" />
            </a>
          </div>
        ) : (
          <div className="py-3 flex justify-center shrink-0">
            <a
              href="https://crossworldspain.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-white dark:bg-[#1E1F20] flex items-center justify-center text-[#1A73E8] hover:bg-white/80 dark:hover:bg-[#252729] transition-colors border-0 shadow-none"
              title="Open crossworldspain.com"
            >
              <Globe className="w-4 h-4" />
            </a>
          </div>
        )}

        {/* ── Navigation Items List ── */}
        <nav className="flex-1 py-1 overflow-y-auto space-y-3">
          {/* Overview Top Item */}
          {overviewItem && (
            <div className="space-y-0.5">
              {renderNavItem(overviewItem)}
            </div>
          )}

          {/* Section: Indexing & Content */}
          {indexingItems.length > 0 && (
            <div className="space-y-0.5 pt-1">
              {isExpandedVisual ? (
                <div className="px-4 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#444746] dark:text-[#9AA0A6] flex items-center justify-between font-gsc">
                  <span>Indexing & Content</span>
                </div>
              ) : (
                <div className="w-8 mx-auto my-1.5" />
              )}
              {indexingItems.map(renderNavItem)}
            </div>
          )}

          {/* Section: Operations & Pipeline */}
          {operationItems.length > 0 && (
            <div className="space-y-0.5 pt-1">
              {isExpandedVisual ? (
                <div className="px-4 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#444746] dark:text-[#9AA0A6] flex items-center justify-between font-gsc">
                  <span>Operations & Pipeline</span>
                </div>
              ) : (
                <div className="w-8 mx-auto my-1.5" />
              )}
              {operationItems.map(renderNavItem)}
            </div>
          )}

          {/* Section: Settings & System */}
          {systemItems.length > 0 && (
            <div className="space-y-0.5 pt-1">
              {isExpandedVisual ? (
                <div className="px-4 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#444746] dark:text-[#9AA0A6] flex items-center justify-between font-gsc">
                  <span>Settings & Access</span>
                </div>
              ) : (
                <div className="w-8 mx-auto my-1.5" />
              )}
              {systemItems.map(renderNavItem)}
            </div>
          )}
        </nav>

        {/* ── Footer: Collapse Button & Account Status ── */}
        <div className="p-2 shrink-0 space-y-1 border-0 shadow-none">
          {/* Desktop Collapse Toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="w-full hidden lg:flex items-center justify-start gap-3 px-3 py-2 rounded-r-full text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#E1E8F5] dark:hover:bg-[#202124] transition-colors cursor-pointer text-xs"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4 mx-auto" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span className="font-gsc font-medium">Collapse menu</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
