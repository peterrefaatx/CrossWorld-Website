import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Mail,
  Send,
  FileText,
  Newspaper,
  Menu,
} from "lucide-react";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export function AdminMobileNav({ onOpenDrawer }) {
  const location = useLocation();
  const { adminTheme, isDark } = useAdminTheme();

  const navItems = [
    {
      key: "dashboard",
      label: "Dashboard",
      path: "/islamworld",
      exact: true,
      icon: LayoutDashboard,
    },
    {
      key: "submissions",
      label: "Inquiries",
      path: "/islamworld/submissions",
      icon: Mail,
    },
    {
      key: "campaigns",
      label: "Campaigns",
      path: "/islamworld/campaigns",
      icon: Send,
    },
    {
      key: "invoices",
      label: "Invoices",
      path: "/islamworld/invoices",
      icon: FileText,
    },
    {
      key: "articles",
      label: "Articles",
      path: "/islamworld/articles",
      icon: Newspaper,
    },
  ];

  const isActive = (item) =>
    item.exact
      ? location.pathname === item.path
      : location.pathname.startsWith(item.path);

  const themeStyles = {
    zinc: {
      bar: "bg-white/95 border-zinc-200/90 text-zinc-600 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]",
      activeText: "text-zinc-900 font-semibold",
      activeIndicator: "bg-zinc-900",
      inactiveText: "text-zinc-400 hover:text-zinc-700",
      activeBg: "bg-zinc-100/90",
    },
    dark: {
      bar: "bg-[#18181c]/95 border-zinc-800/90 text-zinc-400 shadow-[0_-4px_24px_rgba(0,0,0,0.5)]",
      activeText: "text-zinc-100 font-semibold",
      activeIndicator: "bg-zinc-100",
      inactiveText: "text-zinc-500 hover:text-zinc-300",
      activeBg: "bg-[#272730]",
    },
  };

  const th = themeStyles[adminTheme] || themeStyles.zinc;

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className={`fixed bottom-0 left-0 right-0 z-30 lg:hidden border-t backdrop-blur-md px-2 py-1.5 transition-colors ${th.bar}`}
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navItems.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;

          return (
            <Link
              key={item.key}
              to={item.path}
              className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all min-h-[46px] select-none ${
                active ? th.activeText : th.inactiveText
              }`}
            >
              <div
                className={`relative flex items-center justify-center w-8 h-7 rounded-lg transition-colors ${
                  active ? th.activeBg : ""
                }`}
              >
                <Icon className={`w-4 h-4 transition-transform ${active ? "scale-105" : ""}`} />
                {active && (
                  <span
                    className={`absolute -bottom-0.5 w-1 h-1 rounded-full ${th.activeIndicator}`}
                  />
                )}
              </div>
              <span className="text-[10px] tracking-tight mt-0.5 font-medium leading-none">
                {item.label}
              </span>
            </Link>
          );
        })}

        {/* Menu / More Button */}
        <button
          type="button"
          onClick={onOpenDrawer}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all min-h-[46px] select-none cursor-pointer ${th.inactiveText}`}
          aria-label="Open navigation menu"
        >
          <div className="flex items-center justify-center w-8 h-7 rounded-lg">
            <Menu className="w-4 h-4" />
          </div>
          <span className="text-[10px] tracking-tight mt-0.5 font-medium leading-none">
            Menu
          </span>
        </button>
      </div>
    </nav>
  );
}
