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
  const { isDark } = useAdminTheme();

  const navItems = [
    {
      key: "dashboard",
      label: "Overview",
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
      label: "Emails",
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

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-30 lg:hidden border-0 shadow-none bg-[#F0F4F9]/95 dark:bg-[#131314]/95 backdrop-blur-md px-2 py-1.5 transition-colors"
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
                active
                  ? "text-[#041E49] dark:text-[#C2E7FF] font-semibold"
                  : "text-[#5F6368] dark:text-[#9AA0A6] font-medium hover:text-[#202124] dark:hover:text-[#E8EAED]"
              }`}
            >
              <div
                className={`flex items-center justify-center w-10 h-7 rounded-full transition-colors ${
                  active ? "bg-[#D3E3FD] dark:bg-[#004A77]" : ""
                }`}
              >
                <Icon
                  className="w-4 h-4"
                  strokeWidth={active ? 2.3 : 2}
                />
              </div>
              <span className={`text-[10px] tracking-tight mt-0.5 font-gsc leading-none ${active ? "font-semibold" : "font-medium"}`}>
                {item.label}
              </span>
            </Link>
          );
        })}

        {/* Menu / More Drawer Button */}
        <button
          type="button"
          onClick={onOpenDrawer}
          className="flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all min-h-[46px] select-none cursor-pointer text-[#5F6368] dark:text-[#9AA0A6] font-medium hover:text-[#202124] dark:hover:text-[#E8EAED]"
          aria-label="Open full admin menu"
        >
          <div className="flex items-center justify-center w-10 h-7 rounded-full">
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
