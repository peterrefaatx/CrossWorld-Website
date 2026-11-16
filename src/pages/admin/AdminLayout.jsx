import React, { useState, Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "react-i18next";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminMobileNav } from "@/components/admin/AdminMobileNav";
import { AdminShortcutsModal } from "@/components/admin/AdminShortcutsModal";
import { AdminThemeProvider, useAdminTheme } from "@/lib/AdminThemeContext";
import { prefetchAdminData } from "@/api/apiClient";
import SEO from "@/components/SEO";

function AdminLayoutContent() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { i18n } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() =>
    typeof window !== "undefined" && window.innerWidth >= 1024 ? false : true
  );
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { adminTheme, setAdminTheme, isDark } = useAdminTheme();

  // Switch Apple Touch Icon, Web Manifest and App Title specifically for /islamworld PWA
  useEffect(() => {
    let touchIcon = document.querySelector('link[rel="apple-touch-icon"]');
    const prevTouchHref = touchIcon ? touchIcon.getAttribute("href") : null;
    if (touchIcon) {
      touchIcon.setAttribute("href", "/admin-apple-touch-icon.png?v=20");
    }

    let manifest = document.querySelector('link[rel="manifest"]');
    const prevManifestHref = manifest ? manifest.getAttribute("href") : null;
    if (manifest) {
      manifest.setAttribute("href", "/admin.webmanifest?v=20");
    }

    let appTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    const prevTitle = appTitle ? appTitle.getAttribute("content") : null;
    if (appTitle) {
      appTitle.setAttribute("content", "CrossWorld Admin");
    }

    return () => {
      if (touchIcon && prevTouchHref) touchIcon.setAttribute("href", prevTouchHref);
      if (manifest && prevManifestHref) manifest.setAttribute("href", prevManifestHref);
      if (appTitle && prevTitle) appTitle.setAttribute("content", prevTitle);
    };
  }, []);

  // Initialize Service Worker for Admin PWA Standalone Lifecycle
  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      if (window.location.protocol === "https:" || window.location.hostname === "localhost") {
        navigator.serviceWorker.register("/admin-sw.js").catch(() => {});
      }
    }
  }, []);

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

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsCollapsed(true);
    }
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

  // Lock background scroll when mobile sidebar drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Prevent mobile browsers (especially iOS Safari) from auto-zooming on input focus
  useEffect(() => {
    const lockViewport = (e) => {
      const target = e.target;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        const meta = document.querySelector('meta[name="viewport"]');
        if (meta) {
          meta.setAttribute(
            "content",
            "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"
          );
        }
      }
    };

    document.addEventListener("focusin", lockViewport, { passive: true });
    document.addEventListener("touchstart", lockViewport, { passive: true });
    return () => {
      document.removeEventListener("focusin", lockViewport);
      document.removeEventListener("touchstart", lockViewport);
    };
  }, []);

  const themeBgMap = {
    zinc: "bg-[#F0F4F9] text-[#202124]",
    dark: "bg-[#202124] text-[#E8EAED] dark",
  };

  return (
    <div
      className={`min-h-screen admin-scope font-gsc antialiased ${
        themeBgMap[adminTheme] || themeBgMap.zinc
      } ${isDark ? "dark" : ""}`}
      dir="ltr"
    >
      {/* ── Topbar (Full-width, Fixed Top-0, Stationary, Never moves) ── */}
      <AdminTopbar
        onOpenMobile={() => setMobileOpen((prev) => !prev)}
        onToggleSidebar={() => {
          if (typeof window !== "undefined" && window.innerWidth < 1024) {
            setMobileOpen((prev) => !prev);
          } else {
            setIsCollapsed((prev) => !prev);
          }
        }}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        user={user}
        onLogout={logout}
      />

      {/* ── Sidebar (Desktop Collapsible & Mobile Drawer, Clipped strictly under header at top-16) ── */}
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

      {/* ── Main Layout Wrapper (Padded top by 16 + safe-area-inset-top to sit below fixed header, padded left beside sidebar) ── */}
      <SEO fallbackTitle="CrossWorld | Admin Panel" noindex={true} />
      <div
        className={`min-h-screen flex flex-col transition-all duration-200 ease-out ${
          isCollapsed ? "lg:pl-16" : "lg:pl-64"
        }`}
        style={{
          paddingTop: "calc(4rem + env(safe-area-inset-top, 0px))",
        }}
      >
        {/* Content Area with Mobile Safe Bottom Padding */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 lg:pb-8">
          <Suspense fallback={<div className="w-full min-h-[10vh]" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      {/* ── Native Feel Mobile Bottom Navigation Bar (< lg screens) ── */}
      <AdminMobileNav onOpenDrawer={() => setMobileOpen(true)} />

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