import React, { useState, Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "react-i18next";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import SEO from "@/components/SEO";

export default function AdminLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { i18n } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    i18n.changeLanguage("en");
  }, [i18n]);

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

  return (
    <div
      className="min-h-screen admin-scope font-roboto-admin bg-[#F8FAFC] text-slate-900 antialiased"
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
          user={user}
          onLogout={logout}
        />

        {/* Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Suspense
            fallback={
              <div className="w-full min-h-[50vh] flex items-center justify-center">
                <div className="flex flex-col items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-[#032C48] animate-spin" />
                  <span className="text-xs text-slate-400 font-medium">
                    Loading...
                  </span>
                </div>
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}