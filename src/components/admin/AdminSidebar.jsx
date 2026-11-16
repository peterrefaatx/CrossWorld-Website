import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  Newspaper,
  MessageSquare,
  Mail,
  FileText,
  Send,
  Smartphone,
  Settings,
  ChevronRight,
  ChevronDown,
  Globe,
  ExternalLink,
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
    key: "team_app",
    label: "Team App (iOS)",
    path: "/team",
    icon: Smartphone,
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

  // Collapsible section dropdowns (opened by default)
  const [openSections, setOpenSections] = useState({
    indexing: true,
    operations: true,
    system: true,
  });

  const toggleSection = (key) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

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
        className={`group flex items-center h-10 px-1 mx-2 rounded-lg transition-colors select-none ${
          active
            ? "bg-[#D3E3FD] dark:bg-[#004A77] text-[#202124] dark:text-[#C2E7FF] font-semibold"
            : "text-[#5F6368] dark:text-[#9AA0A6] font-medium hover:bg-[#E1E8F5] dark:hover:bg-[#303134] hover:text-[#202124] dark:hover:text-[#E8EAED]"
        }`}
      >
        <div className="w-10 h-10 flex items-center justify-center shrink-0">
          <Icon
            className={`w-[18px] h-[18px] shrink-0 transition-colors ${
              active
                ? "text-[#202124] dark:text-[#C2E7FF]"
                : "text-[#5F6368] dark:text-[#9AA0A6] group-hover:text-[#202124] dark:group-hover:text-[#E8EAED]"
            }`}
            strokeWidth={active ? 2.3 : 2}
          />
        </div>

        <span
          className={`text-[13px] font-gsc truncate whitespace-nowrap overflow-hidden transition-all duration-200 ease-out ${
            active ? "font-semibold text-[#202124] dark:text-[#C2E7FF]" : "font-medium"
          } ${
            isCollapsedVisual
              ? "max-w-0 opacity-0 pointer-events-none ml-0"
              : "max-w-[170px] opacity-100 ml-1.5"
          }`}
        >
          {item.label}
        </span>
      </Link>
    );
  };

  const renderSection = (key, title, items) => {
    if (!items || items.length === 0) return null;
    const isOpen = openSections[key] !== false;

    return (
      <div className="space-y-0.5">
        <div
          className={`overflow-hidden transition-all duration-200 ease-out ${
            isCollapsedVisual
              ? "max-h-0 opacity-0 py-0 pointer-events-none"
              : "max-h-9 opacity-100"
          }`}
        >
          <button
            type="button"
            onClick={() => toggleSection(key)}
            className="w-full flex items-center justify-between px-3.5 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors cursor-pointer select-none group font-gsc"
            title={isOpen ? `Collapse ${title}` : `Expand ${title}`}
          >
            <span className="whitespace-nowrap truncate font-semibold">
              {title}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] group-hover:text-[#202124] dark:group-hover:text-[#E8EAED] transition-transform duration-200 shrink-0 ${
                isOpen ? "rotate-0" : "-rotate-90"
              }`}
            />
          </button>
        </div>

        <div
          className={`overflow-hidden transition-all duration-200 ease-out space-y-0.5 ${
            isOpen
              ? "max-h-96 opacity-100"
              : "max-h-0 opacity-0 pointer-events-none"
          }`}
        >
          {items.map(renderNavItem)}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Mobile Drawer Overlay Backdrop (< lg screens, clipped under header) */}
      {mobileOpen && (
        <div
          className="fixed inset-x-0 bottom-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden animate-in fade-in duration-200"
          style={{ top: "calc(4rem + env(safe-area-inset-top, 0px))" }}
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* ── Admin Left Sidebar (Starts strictly under header, matching layout background) ── */}
      <aside
        className={`fixed bottom-0 left-0 z-40 flex flex-col bg-[#F0F4F9] dark:bg-[#202124] border-0 shadow-none transition-all duration-200 ease-out select-none overflow-x-hidden ${
          isCollapsed ? "lg:w-16" : "lg:w-64"
        } w-72 max-w-[85vw] lg:max-w-none ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
        style={{ top: "calc(4rem + env(safe-area-inset-top, 0px))" }}
      >
        {/* ── Top Live Site Button (Direct external link to live site, no dropdown arrow) ── */}
        <div className="p-2 pb-2 shrink-0">
          <a
            href="https://crossworldspain.com"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center h-10 px-1 mx-auto rounded-lg bg-white dark:bg-[#282A2C] text-[#202124] dark:text-[#E8EAED] hover:bg-white/90 dark:hover:bg-[#303134] transition-colors border-0 shadow-none overflow-hidden select-none"
            title="Open crossworldspain.com in new tab"
          >
            <div className="w-10 h-10 flex items-center justify-center shrink-0">
              <div className="w-6 h-6 rounded-full bg-[#1A73E8] flex items-center justify-center shrink-0 shadow-sm">
                <Globe className="w-3.5 h-3.5 text-white" />
              </div>
            </div>

            <div
              className={`flex-1 flex items-center justify-between min-w-0 pr-2 transition-all duration-200 ease-out overflow-hidden ${
                isCollapsedVisual
                  ? "max-w-0 opacity-0 pointer-events-none ml-0"
                  : "max-w-[180px] opacity-100 ml-1.5"
              }`}
            >
              <span className="text-xs font-semibold truncate font-gsc whitespace-nowrap text-[#202124] dark:text-[#E8EAED]">
                crossworldspain.com
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-[#5F6368] dark:text-[#9AA0A6] shrink-0 ml-1.5 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
          </a>
        </div>

        {/* ── Navigation Items List ── */}
        <nav className="flex-1 py-1 overflow-y-auto overflow-x-hidden space-y-1">
          {/* Overview Top Item */}
          {overviewItem && (
            <div className="space-y-0.5">
              {renderNavItem(overviewItem)}
            </div>
          )}

          {/* Section: Indexing & Content */}
          {renderSection("indexing", "Indexing & Content", indexingItems)}

          {/* Section: Operations & Pipeline */}
          {renderSection("operations", "Operations & Pipeline", operationItems)}

          {/* Section: Settings & System */}
          {renderSection("system", "Settings & Access", systemItems)}
        </nav>

        {/* ── Footer: Collapse Button & Account Status ── */}
        <div className="p-2 shrink-0 border-0 shadow-none">
          {/* Desktop Collapse Toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="w-full hidden lg:flex items-center h-10 px-1 mx-auto rounded-lg text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#E1E8F5] dark:hover:bg-[#303134] hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors cursor-pointer text-xs select-none overflow-hidden"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <div className="w-10 h-10 flex items-center justify-center shrink-0">
              <ChevronRight
                className={`w-4 h-4 transition-transform duration-200 ${
                  isCollapsed ? "" : "rotate-180"
                }`}
              />
            </div>
            <span
              className={`font-gsc font-medium whitespace-nowrap overflow-hidden transition-all duration-200 ease-out ${
                isCollapsedVisual
                  ? "max-w-0 opacity-0 pointer-events-none ml-0"
                  : "max-w-[140px] opacity-100 ml-1.5"
              }`}
            >
              Collapse menu
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}


