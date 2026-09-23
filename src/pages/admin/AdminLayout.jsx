import { useState, Suspense, useEffect } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  Newspaper,
  MessageSquare,
  Mail,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ChevronRight,
  FileText,
} from "lucide-react";

const navItems = [
  { key: "dashboard", label: "Dashboard", labelAr: "لوحة التحكم", path: "/islamworld", icon: LayoutDashboard, exact: true, roles: ["admin", "editor"] },
  { key: "articles", label: "Articles", labelAr: "المقالات", path: "/islamworld/articles", icon: Newspaper, roles: ["admin", "editor"] },
  { key: "testimonials", label: "Testimonials", labelAr: "التقييمات", path: "/islamworld/testimonials", icon: MessageSquare, roles: ["admin"] },
  { key: "submissions", label: "Submissions", labelAr: "طلبات التواصل", path: "/islamworld/submissions", icon: Mail, roles: ["admin", "editor"] },
  { key: "invoices", label: "Invoices", labelAr: "الفواتير", path: "/islamworld/invoices", icon: FileText, roles: ["admin", "editor"] },
  { key: "settings", label: "Settings", labelAr: "الإعدادات", path: "/islamworld/settings", icon: Settings, roles: ["admin", "editor"] },
];

const groups = [
  { key: "general", label: "General", items: [0] },
  { key: "finance", label: "Finance & Invoices", items: [4] },
  { key: "content", label: "Content", items: [1, 2, 3] },
  { key: "system", label: "System", items: [5] },
];

export default function AdminLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => localStorage.getItem("adminSidebarCollapsed") === "true");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    i18n.changeLanguage("en");
  }, []);

  useEffect(() => {
    localStorage.setItem("adminSidebarCollapsed", isCollapsed.toString());
  }, [isCollapsed]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const isRtl = false;

  useEffect(() => {
    if (mounted) {
      document.documentElement.dir = "ltr";
      document.documentElement.lang = "en";
    }
  }, [mounted]);

  const isActive = (item) => (item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path));
  const filteredNavItems = navItems.filter((item) => !item.roles || item.roles.includes(user?.role));

  return (
    <div className="min-h-screen admin-scope font-roboto-admin transition-colors duration-300 bg-[#F8FAFB]" dir="ltr">
      {/* ── Sidebar ── */}
      <aside
        className={`fixed top-0 bottom-0 z-50 flex flex-col bg-white border-r border-[#032C48]/10 transition-all duration-300 ease-in-out ${
          isRtl ? "right-0" : "left-0"
        } w-72 max-w-[85vw] lg:max-w-none ${isCollapsed ? "lg:w-20" : "lg:w-64"} ${
          sidebarOpen
            ? "translate-x-0 shadow-2xl"
            : isRtl
            ? "translate-x-full lg:translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Sidebar Header */}
        <div className="px-5 pt-6 pb-4 flex items-center justify-between border-b border-slate-100 lg:border-none">
          {/* Logo on mobile drawer */}
          <div className="flex items-center gap-2 lg:hidden">
            <img src="/images/logofooter.svg" alt="CrossWorld" className="h-7 w-auto object-contain" />
          </div>

          {/* Desktop collapse toggle */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-[7px] bg-[#032C48]/5 hover:bg-[#032C48]/10 text-[#032C48]/60 hover:text-[#032C48] transition-all hidden lg:block ms-auto"
            title={isCollapsed ? t("admin.expand", "Expand") : t("admin.collapse", "Collapse")}
          >
            <ChevronRight
              className={`w-4 h-4 transition-transform duration-200 ${
                isCollapsed ? (isRtl ? "rotate-180" : "rotate-0") : isRtl ? "rotate-0" : "rotate-180"
              }`}
            />
          </button>

          {/* Mobile close button */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-[7px] text-[#032C48]/60 hover:text-[#032C48] hover:bg-slate-100 transition-colors lg:hidden"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Separator for desktop */}
        <div className="hidden lg:block mx-5 h-px bg-[#032C48]/5" />

        {/* Nav list */}
        <nav className="flex-1 px-3 py-5 overflow-y-auto space-y-5">
          {groups.map((group) => {
            const groupItems = group.items.map((i) => filteredNavItems.find((n) => n === navItems[i])).filter(Boolean);
            if (!groupItems.length) return null;
            return (
              <div key={group.key}>
                <div className="text-[10px] font-bold uppercase text-[#032C48]/30 px-3 pb-2 tracking-[0.15em] lg:block">
                  {isCollapsed ? <div className="hidden lg:block mx-1 my-1 h-px bg-[#032C48]/5" /> : t("admin.groups." + group.key, group.label)}
                </div>
                <div className="space-y-1">
                  {groupItems.map((item) => (
                    <SideNavItem
                      key={item.path}
                      item={item}
                      active={isActive(item)}
                      onClick={() => setSidebarOpen(false)}
                      isCollapsed={isCollapsed}
                      isRtl={isRtl}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* User Card at bottom of drawer */}
        <div className="p-3 border-t border-slate-100">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-[7px] bg-[#F8FAFB] border border-[#032C48]/10">
            <div className="min-w-0 flex-1">
              <div className="text-[#032C48] text-xs font-bold truncate">{user?.full_name || "Admin"}</div>
              <div className="text-[#032C48]/40 text-[10px] truncate" dir="ltr">
                {user?.email || ""}
              </div>
            </div>
            <button
              onClick={logout}
              className="p-1.5 rounded-[7px] text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              title={t("admin.logout", "Logout")}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-[#032C48]/50 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-200"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Main content wrapper ── */}
      <div
        className={`min-h-screen flex flex-col relative z-10 transition-all duration-300 ${
          isRtl ? (isCollapsed ? "lg:mr-20" : "lg:mr-64") : isCollapsed ? "lg:ml-20" : "lg:ml-64"
        }`}
      >
        {/* Topbar Header */}
        <header className="sticky top-0 z-30 px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-3 bg-white border-b border-[#032C48]/10">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden flex items-center justify-center w-8 h-8 rounded-[7px] bg-[#032C48]/5 hover:bg-[#032C48]/10 text-[#032C48] border border-[#032C48]/10 transition-colors flex-shrink-0 cursor-pointer"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4 text-[#032C48]" />
            </button>
            <Link to="/islamworld" className="flex items-center gap-2 flex-shrink-0">
              <img src="/images/logofooter.svg" alt="CrossWorld" className="h-6 sm:h-7 w-auto object-contain" />
            </Link>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-[7px] transition-all bg-[#F8FAFB] border border-[#032C48]/10 text-[#032C48]/75 hover:text-[#032C48] whitespace-nowrap flex-shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="whitespace-nowrap leading-none">{t("admin.viewSite", "View Site")}</span>
            </Link>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-[7px] transition-all border border-red-200 text-red-500 hover:text-red-700 hover:bg-red-50 whitespace-nowrap flex-shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="whitespace-nowrap leading-none hidden sm:inline">{t("admin.logout", "Logout")}</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main
          className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:p-8 max-w-6xl w-full mx-auto"
          onClick={() => !isCollapsed && window.innerWidth >= 1024 && setIsCollapsed(true)}
        >
          <Suspense
            fallback={
              <div className="w-full min-h-[50vh] flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 rounded-full border-2 border-[#032C48]/10 border-t-[#F15F22] animate-spin" />
                  <span className="text-[#032C48]/40 text-xs font-medium">{t("admin.loading", "Loading...")}</span>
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

function SideNavItem({ item, active, onClick, isCollapsed, isRtl }) {
  const { t } = useTranslation();
  return (
    <Link
      to={item.path}
      onClick={onClick}
      title={isCollapsed ? t("admin." + item.key, item.label) : undefined}
      className={`group flex items-center gap-3 px-3 py-2.5 rounded-[7px] transition-all duration-150 relative ${
        isCollapsed ? "lg:justify-center" : ""
      } ${
        active
          ? "bg-[#F15F22]/10 border border-[#F15F22]/20 text-[#032C48] font-bold"
          : "border border-transparent text-[#032C48]/70 hover:text-[#032C48] hover:bg-slate-100/60 font-medium"
      }`}
    >
      <item.icon className={`w-4 h-4 flex-shrink-0 transition-colors ${active ? "text-[#F15F22]" : "text-[#032C48]/50 group-hover:text-[#032C48]"}`} />
      {/* On desktop collapsed: hide text. On mobile drawer: always show text! */}
      <span className={`text-xs ${isCollapsed ? "lg:hidden" : ""}`}>
        {t("admin." + item.key, item.label)}
      </span>
      {!isCollapsed && active && (
        <ChevronRight className={`w-3.5 h-3.5 text-[#F15F22]/60 ${isRtl ? "mr-auto rotate-180" : "ml-auto"}`} />
      )}
    </Link>
  );
}