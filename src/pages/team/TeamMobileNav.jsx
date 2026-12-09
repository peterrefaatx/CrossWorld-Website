import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FolderKanban,
  CheckSquare,
  Bell,
  Settings,
  Menu,
} from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export function TeamMobileNav({
  onOpenDrawer,
  clients = [],
  tasks = [],
}) {
  const location = useLocation();
  const { isDark } = useAdminTheme();

  const openedFilesCount = (clients || []).length;
  const pendingTasksCount = (tasks || []).filter(
    (t) =>
      !Boolean(t && (t.isReminder || t.assignedToId === "reminder")) &&
      t.status !== "done"
  ).length;
  const remindersCount = (tasks || []).filter(
    (t) =>
      Boolean(t && (t.isReminder || t.assignedToId === "reminder")) &&
      t.status !== "done"
  ).length;

  const navItems = [
    {
      key: "files",
      label: "Files",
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
    },
    {
      key: "reminders",
      label: "Reminders",
      path: "/team/reminders",
      icon: Bell,
      count: remindersCount,
    },
    {
      key: "settings",
      label: "Settings",
      path: "/team/settings",
      icon: Settings,
    },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-30 lg:hidden border-0 shadow-none bg-[#F0F4F9]/95 dark:bg-[#06111D]/95 backdrop-blur-md px-2 py-1.5 transition-colors"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navItems.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;

          return (
            <Link
              key={item.key}
              to={item.path}
              className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all min-h-[46px] select-none ${
                active
                  ? "text-[#041E49] dark:text-[#C2E7FF] font-semibold"
                  : "text-[#5F6368] dark:text-[#94ADC7] font-medium hover:text-[#202124] dark:hover:text-[#E8F0F8]"
              }`}
            >
              <div
                className={`flex items-center justify-center w-10 h-7 rounded-full transition-colors relative ${
                  active ? "bg-[#D3E3FD] dark:bg-[#0E4B82]" : ""
                }`}
              >
                <Icon
                  className="w-4 h-4"
                  strokeWidth={active ? 2.3 : 2}
                />
                {typeof item.count === "number" && item.count > 0 && (
                  <span
                    className={`absolute -top-1 -right-1 px-1 min-w-[14px] h-[14px] rounded-full text-white text-[9px] font-bold flex items-center justify-center ${
                      active ? "bg-[#041E49] dark:bg-white dark:text-[#041E49]" : "bg-[#5F6368]"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] tracking-tight mt-0.5 font-gsc leading-none ${
                  active ? "font-semibold" : "font-medium"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}

        {/* Menu / Drawer Toggle */}
        <button
          type="button"
          onClick={onOpenDrawer}
          className="flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all min-h-[46px] select-none cursor-pointer text-[#5F6368] dark:text-[#94ADC7] font-medium hover:text-[#202124] dark:hover:text-[#E8F0F8]"
          aria-label="Open navigation drawer"
        >
          <div className="flex items-center justify-center w-10 h-7 rounded-full transition-colors">
            <Menu className="w-4 h-4" />
          </div>
          <span className="text-[10px] tracking-tight mt-0.5 font-gsc leading-none">
            Menu
          </span>
        </button>
      </div>
    </nav>
  );
}
