import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FolderKanban,
  CheckSquare,
  Bell,
  Settings,
  ChevronDown,
  ExternalLink,
  LogOut,
  Users,
} from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import { useOverlayHistory } from "@/lib/useOverlayHistory";
import { useSwipeDismiss } from "@/lib/useSwipeDismiss";

export function TeamSidebar({
  isCollapsed,
  onToggleCollapse,
  onOpen,
  onClose,
  mobileOpen,
  onCloseMobile,
  clients = [],
  tasks = [],
  currentUser,
  onLogout,
}) {
  const location = useLocation();
  const { isDark } = useAdminTheme();
  const drawerRef = useRef(null);
  const backdropRef = useRef(null);

  useOverlayHistory(mobileOpen, onCloseMobile);
  useSwipeDismiss({
    enabled: mobileOpen,
    direction: "drawer-left",
    containerRef: drawerRef,
    backdropRef,
    onDismiss: onCloseMobile,
    maxWidthPx: 1023,
  });

  // Collapsible section state
  const [openSections, setOpenSections] = useState({
    workspace: true,
    system: true,
  });

  const toggleSection = (key) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && onCloseMobile) onCloseMobile();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const isExpandedVisual = !isCollapsed || mobileOpen;
  const isCollapsedVisual = isCollapsed && !mobileOpen;

  const handleNavClick = () => {
    if (mobileOpen && onCloseMobile) {
      onCloseMobile();
    }
  };

  // Counts
  const openedFilesCount = (clients || []).length;
  const pendingTasksCount = (tasks || []).filter(
    (t) =>
      !Boolean(t && (t.isReminder || t.assignedToId === "reminder")) &&
      t.status !== "done"
  ).length;
  const urgentTasksCount = (tasks || []).filter(
    (t) =>
      !Boolean(t && (t.isReminder || t.assignedToId === "reminder")) &&
      t.status !== "done" &&
      t.priority === "urgent"
  ).length;
  const remindersCount = (tasks || []).filter(
    (t) =>
      Boolean(t && (t.isReminder || t.assignedToId === "reminder")) &&
      t.status !== "done"
  ).length;

  const workspaceNavItems = [
    {
      key: "files",
      label: "Opened Files",
      path: "/team/files",
      icon: FolderKanban,
      count: openedFilesCount,
    },
    {
      key: "tasks",
      label: "Tasks",
      path: "/team/tasks",
      icon: CheckSquare,
      count: pendingTasksCount,
      urgentCount: urgentTasksCount,
    },
    {
      key: "reminders",
      label: "Reminders",
      path: "/team/reminders",
      icon: Bell,
      count: remindersCount,
    },
  ];

  const systemNavItems = [
    {
      key: "settings",
      label: "Workspace Settings",
      path: "/team/settings",
      icon: Settings,
    },
  ];

  const isActive = (path) => location.pathname === path;

  const renderNavItem = (item) => {
    const active = isActive(item.path);
    const Icon = item.icon;

    return (
      <Link
        key={item.path}
        to={item.path}
        onClick={handleNavClick}
        title={isCollapsedVisual ? item.label : undefined}
        className={`group flex items-center h-10 mx-3 px-0 rounded-lg transition-colors select-none ${
          active
            ? "bg-[#D3E3FD] dark:bg-[#0E4B82] text-[#202124] dark:text-[#C2E7FF] font-semibold"
            : "text-[#5F6368] dark:text-[#94ADC7] font-medium hover:bg-[#E1E8F5] dark:hover:bg-[#162C46] hover:text-[#202124] dark:hover:text-[#E8F0F8]"
        }`}
      >
        <div className="w-10 h-10 flex items-center justify-center shrink-0">
          <Icon
            className={`w-[18px] h-[18px] shrink-0 transition-colors ${
              active
                ? "text-[#202124] dark:text-[#C2E7FF]"
                : "text-[#5F6368] dark:text-[#94ADC7] group-hover:text-[#202124] dark:group-hover:text-[#E8F0F8]"
            }`}
            strokeWidth={active ? 2.3 : 2}
          />
        </div>

        <span
          className={`text-[13px] font-gsc truncate whitespace-nowrap overflow-hidden transition-all duration-200 ease-out flex-1 ${
            active
              ? "font-semibold text-[#202124] dark:text-[#C2E7FF]"
              : "font-medium"
          } ${
            isCollapsedVisual
              ? "max-w-0 opacity-0 pointer-events-none ml-0"
              : "max-w-[170px] opacity-100 ml-1.5"
          }`}
        >
          {item.label}
        </span>

        {/* Count Badge in expanded visual */}
        {!isCollapsedVisual && typeof item.count === "number" && item.count > 0 && (
          <span
            className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full shrink-0 mr-1.5 ${
              item.urgentCount > 0
                ? "bg-[#D93025] text-white"
                : active
                ? "bg-[#081726] text-white dark:bg-white dark:text-[#111827]"
                : "bg-[#E1E8F5] dark:bg-[#162C46] text-[#5F6368] dark:text-[#94ADC7]"
            }`}
          >
            {item.count}
          </span>
        )}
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
            className="w-full flex items-center justify-between px-3.5 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#5F6368] dark:text-[#94ADC7] hover:text-[#202124] dark:hover:text-[#E8F0F8] transition-colors cursor-pointer select-none group font-gsc"
            title={isOpen ? `Collapse ${title}` : `Expand ${title}`}
          >
            <span className="whitespace-nowrap truncate font-semibold">
              {title}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#5F6368] dark:text-[#94ADC7] group-hover:text-[#202124] dark:group-hover:text-[#E8F0F8] transition-transform duration-200 shrink-0 ${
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
      {/* Mobile Drawer Overlay Backdrop (< lg screens) */}
      {mobileOpen && (
        <div
          ref={backdropRef}
          className="fixed inset-x-0 bottom-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden animate-in fade-in duration-200"
          style={{ top: "calc(4rem + env(safe-area-inset-top, 0px))" }}
          onClick={onCloseMobile}
        />
      )}

      {/* Main Sidebar Shell (Fixed left, sits under fixed topbar) */}
      <aside
        ref={drawerRef}
        className={`fixed left-0 bottom-0 z-40 bg-[#F0F4F9] dark:bg-[#081726] border-0 shadow-none transition-all duration-200 ease-out flex flex-col justify-between overflow-x-hidden ${
          mobileOpen
            ? "translate-x-0 w-64 shadow-2xl"
            : "-translate-x-full lg:translate-x-0"
        } ${isCollapsed ? "lg:w-16" : "lg:w-64"}`}
        style={{ top: "calc(4rem + env(safe-area-inset-top, 0px))" }}
        aria-label="Workspace Navigation"
      >
        {/* Navigation Items Scroll Area */}
        <div className="flex-1 overflow-y-auto py-3 space-y-3 custom-scrollbar">
          {/* Section 1: Active Cases & Tasks */}
          {renderSection("workspace", "Legal Operations", workspaceNavItems)}

          {/* Section 2: System & Admin Portal Switch */}
          {renderSection("system", "System", systemNavItems)}
        </div>

        {/* Footer User / Status Info */}
        <div className="p-2 border-t border-[#E1E8F5] dark:border-[#162C46]">
          <div
            className={`flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-[#E1E8F5] dark:hover:bg-[#162C46] transition-colors cursor-pointer select-none ${
              isCollapsedVisual ? "justify-center" : ""
            }`}
            title={currentUser?.name || "Member"}
          >
            <div
              className={`w-7 h-7 rounded-full ${
                currentUser?.color || "bg-blue-600"
              } text-white flex items-center justify-center font-bold text-xs shrink-0 uppercase`}
            >
              {currentUser?.avatar || String(currentUser?.name || "U").slice(0, 1)}
            </div>
            {!isCollapsedVisual && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#202124] dark:text-[#E8F0F8] truncate">
                  {currentUser?.name || "Member"}
                </div>
                <div className="text-[10px] text-[#5F6368] dark:text-[#94ADC7] truncate">
                  {currentUser?.role || "Paralegal"}
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
