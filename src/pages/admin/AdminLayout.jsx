import React, { useState, Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "react-i18next";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminShortcutsModal } from "@/components/admin/AdminShortcutsModal";
import { AdminThemeProvider, useAdminTheme } from "@/lib/AdminThemeContext";
import { prefetchAdminData } from "@/api/apiClient";
import SEO from "@/components/SEO";

function AdminLayoutContent() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { i18n } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();

  // Global Admin Panel Keyboard Shortcuts (Strictly excluding fast page navigation)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInput =
        e.target &&
        (e.target.matches?.("input, textarea, select") ||
          e.target.isContentEditable ||
          e.target.getAttribute?.("role") === "textbox");

      // Escape: Dismiss shortcuts modal, collapse sidebar, close mobile menu, blur input
      if (e.key === "Escape") {
        if (shortcutsOpen) {
          e.preventDefault();
          setShortcutsOpen(false);
          return;
        }
        if (mobileOpen) {
          e.preventDefault();
          setMobileOpen(false);
          return;
        }
        if (!isCollapsed) {
          setIsCollapsed(true);
          return;
        }
        if (isInput) {
          e.target.blur?.();
          return;
        }
        return;
      }

      // Do NOT fire single-key shortcuts while user is typing inside form inputs
      if (isInput) return;

      // Do NOT fire if modifier keys (Ctrl/Alt/Meta) are active
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      // '?' or Shift + '/': Open Keyboard Shortcuts Modal
      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }

      // '/': Focus active page search bar
      if (e.key === "/" && !e.shiftKey) {
        e.preventDefault();
        const searchInput = document.querySelector(
          'input[type="search"], input[placeholder*="search" i], input[placeholder*="Search" i], input[data-shortcut="search"]'
        );
        if (searchInput) {
          searchInput.focus();
          searchInput.select?.();
        }
        return;
      }

      // '[': Toggle sidebar collapse / expand
      if (e.key === "[") {
        e.preventDefault();
        setIsCollapsed((prev) => !prev);
        return;
      }

      // 't' or 'T': Toggle Admin Theme mode (Linear Zinc ⇄ Matte Black)
      if (e.key === "t" || e.key === "T") {
        e.preventDefault();
        setAdminTheme(isDark ? "zinc" : "dark");
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcutsOpen, mobileOpen, isCollapsed, isDark, setAdminTheme]);

  useEffect(() => {
    setMounted(true);
    i18n.changeLanguage("en");
  }, [i18n]);

  // Background prefetch all core admin resources for instant 0ms transitions
  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => {
        prefetchAdminData().catch(() => {});
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [user]);

  // Close sidebar and mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
    setIsCollapsed(true);
  }, [location.pathname]);

  // Maintain browser tab title
  useEffect(() => {
    document.title = "CrossWorld | Admin Panel";
  }, [location.pathname]);

  useEffect(() => {
    if (mounted) {
      document.documentElement.dir = "ltr";
      document.documentElement.lang = "en";
    }
  }, [mounted]);

  const themeBgMap = {
    zinc: "bg-[#F9F9FA] text-zinc-900",
    dark: "bg-[#09090B] text-zinc-100 dark",
  };

  return (
    <div
      className={`min-h-screen admin-scope font-roboto-admin transition-colors duration-150 antialiased ${
        themeBgMap[adminTheme] || themeBgMap.zinc
      } ${isDark ? "dark" : ""}`}
      dir="ltr"
    >
      {/* ── Sidebar ── */}
      <AdminSidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
        onOpen={() => setIsCollapsed(false)}
        onClose={() => setIsCollapsed(true)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        user={user}
        onLogout={logout}
      />

      {/* ── Main Layout Wrapper ── */}
      <SEO fallbackTitle="CrossWorld | Admin Panel" noindex={true} />
      <div className="min-h-screen flex flex-col transition-all duration-200 ease-out lg:ml-14">
        {/* Topbar */}
        <AdminTopbar
          onOpenMobile={() => setMobileOpen(true)}
          onToggleSidebar={() => {
            if (window.innerWidth < 1024) {
              setMobileOpen((prev) => !prev);
            } else {
              setIsCollapsed((prev) => !prev);
            }
          }}
          onOpenShortcuts={() => setShortcutsOpen(true)}
          user={user}
          onLogout={logout}
        />

        {/* Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Suspense fallback={<div className="w-full min-h-[10vh]" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      {/* ── Keyboard Shortcuts Cheat Sheet Modal ── */}
      <AdminShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </div>
  );
}

export default function AdminLayout() {
  return (
    <AdminThemeProvider>
      <AdminLayoutContent />
    </AdminThemeProvider>
  );
}