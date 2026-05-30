import { useState, Suspense, useEffect } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import Logo from "@/components/Logo";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard, Newspaper, MessageSquare, Mail, Settings,
  LogOut, Menu, X, ExternalLink, ChevronRight
} from "lucide-react";

const navItems = [
  { key: "dashboard", label: "Dashboard", labelAr: "لوحة التحكم", path: "/admin", icon: LayoutDashboard, exact: true, roles: ['admin', 'editor'] },
  { key: "articles", label: "Articles", labelAr: "المقالات", path: "/admin/articles", icon: Newspaper, roles: ['admin', 'editor'] },
  { key: "testimonials", label: "Testimonials", labelAr: "التقييمات", path: "/admin/testimonials", icon: MessageSquare, roles: ['admin'] },
  { key: "submissions", label: "Submissions", labelAr: "طلبات التواصل", path: "/admin/submissions", icon: Mail, roles: ['admin', 'editor'] },
  { key: "settings", label: "Settings", labelAr: "الإعدادات", path: "/admin/settings", icon: Settings, roles: ['admin', 'editor'] },
];

const groups = [
  { key: "general", label: "عام", items: [0] },
  { key: "content", label: "المحتوى", items: [1, 2, 3] },
  { key: "system", label: "النظام", items: [4] },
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
  }, []);

  useEffect(() => {
    localStorage.setItem("adminSidebarCollapsed", isCollapsed.toString());
  }, [isCollapsed]);

  const isRtl = i18n.language === 'ar';

  useEffect(() => {
    if (mounted) {
      document.documentElement.dir = isRtl ? "rtl" : "ltr";
      document.documentElement.lang = i18n.language;
    }
  }, [isRtl, i18n.language, mounted]);

  const isActive = (item) =>
    item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);

  const filteredNavItems = navItems.filter(item =>
    !item.roles || item.roles.includes(user?.role)
  );

  return (
    <div className="min-h-screen font-heading transition-colors duration-300" dir={isRtl ? "rtl" : "ltr"}
      style={{ background: "linear-gradient(135deg, #010d18 0%, #01111d 50%, #02172a 100%)" }}>

      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full opacity-[0.07]"
          style={{ background: "radial-gradient(circle, #e87a10 0%, transparent 70%)" }} />
        <div className="absolute bottom-[-20%] left-[10%] w-[500px] h-[500px] rounded-full opacity-[0.04]"
          style={{ background: "radial-gradient(circle, #3a7fad 0%, transparent 70%)" }} />
        <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] rounded-full opacity-[0.03]"
          style={{ background: "radial-gradient(circle, #e87a10 0%, transparent 70%)" }} />
      </div>

      {/* ── Sidebar ── */}
      <aside className={`fixed top-0 bottom-0 z-50 flex flex-col transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
        isRtl ? "right-0" : "left-0"
      } ${
        isCollapsed ? "w-20" : "w-64"
      } ${
        sidebarOpen ? "translate-x-0" : isRtl ? "translate-x-full lg:translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
        style={{
          background: "linear-gradient(180deg, rgba(1,17,29,0.98) 0%, rgba(2,13,22,0.99) 100%)",
          borderLeft: isRtl ? "1px solid rgba(255,255,255,0.05)" : "none",
          borderRight: !isRtl ? "1px solid rgba(255,255,255,0.05)" : "none",
          backdropFilter: "blur(20px)",
        }}>

        {/* Sidebar top ambient glow */}
        <div className="absolute top-0 right-0 left-0 h-48 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 70% 0%, rgba(232,122,16,0.08) 0%, transparent 70%)" }} />

        {/* Sidebar Header / Toggle */}
        <div className={`relative px-5 pt-7 pb-5 flex items-center ${isCollapsed ? "justify-center" : isRtl ? "justify-start" : "justify-end"}`}>
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)} 
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all hidden lg:block"
            title={isCollapsed ? t('admin.expand') : t('admin.collapse')}
          >
            {isCollapsed ? (
              isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronRight className="w-4 h-4 rotate-180" />
            ) : (
              isRtl ? <ChevronRight className="w-4 h-4 rotate-180" /> : <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Separator */}
        <div className="mx-5 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)" }} />

        {/* Nav */}
        <nav className={`flex-1 ${isCollapsed ? "px-2" : "px-3"} py-5 overflow-y-auto space-y-5`}>
          {groups.map((group) => {
            const groupItems = group.items.map(i => filteredNavItems.find(n => n === navItems[i])).filter(Boolean);
            if (!groupItems.length) return null;
            return (
              <div key={group.key}>
                {!isCollapsed ? (
                  <div className="text-[9px] font-bold uppercase text-white/20 px-3 pb-2 tracking-[0.15em]">{t('admin.groups.' + group.key)}</div>
                ) : (
                  <div className="mx-3 my-2 h-px bg-white/5" />
                )}
                <div className="space-y-0.5">
                  {groupItems.map(item => (
                    <SideNavItem key={item.path} item={item} active={isActive(item)} onClick={() => setSidebarOpen(false)} isCollapsed={isCollapsed} isRtl={isRtl} />
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* User Card */}
        {!isCollapsed ? (
          <div className="p-3 relative">
            <div className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
              style={{ background: "linear-gradient(to top, rgba(232,122,16,0.04), transparent)" }} />
            <div className="relative flex items-center gap-3 px-3 py-3 rounded-2xl"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className={`min-w-0 flex-1 ${isRtl ? "text-right" : "text-left"}`}>
                <div className="text-white/90 text-xs font-bold truncate leading-none mb-1">{user?.full_name || "Admin"}</div>
                <div className="text-white/35 text-[10px] truncate" dir="ltr">{user?.email || ""}</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-3 flex justify-center relative">
            <button onClick={logout} className="p-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors" title={t('admin.logout')}>
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        )}
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Main ── */}
      <div className={`min-h-screen flex flex-col relative z-10 transition-all duration-300 ${
        isRtl 
          ? isCollapsed ? "lg:mr-20" : "lg:mr-64"
          : isCollapsed ? "lg:ml-20" : "lg:ml-64"
      }`}>

        {/* Topbar */}
        <header className="sticky top-0 z-20 px-6 h-14 flex items-center gap-3"
          style={{
            background: "rgba(1,13,22,0.85)",
            backdropFilter: "blur(20px)",
            borderBottom: "1px solid rgba(255,255,255,0.05)",
          }}>
          <button className="lg:hidden p-1.5 rounded-xl transition"
            style={{ color: "rgba(255,255,255,0.6)" }}
            onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          {/* Logo placed in the header where "لوحة التحكم" text was */}
          <div className="flex items-center gap-2">
            <Logo size="small" showText={false} linkTo="/admin" className="h-7 w-auto filter brightness-110" />
          </div>

          <div className={`${isRtl ? "mr-auto" : "ml-auto"} flex items-center gap-2`}>
            {/* Language Switcher */}
            <button onClick={() => {
              const newLang = i18n.language === 'ar' ? 'en' : 'ar';
              i18n.changeLanguage(newLang);
            }}
              className="flex items-center gap-1.5 text-xs text-white/50 hover:text-white/80 px-3 py-2 rounded-xl transition-all duration-200 font-semibold"
              style={{ border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.03)" }}>
              <span>{i18n.language === 'ar' ? 'English' : 'العربية'}</span>
            </button>

            <Link to="/" target="_blank"
              className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white/80 px-3.5 py-2 rounded-xl transition-all duration-200 font-semibold"
              style={{ border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.03)" }}>
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{t('admin.viewSite')}</span>
            </Link>
            <button onClick={logout}
              className="flex items-center gap-1.5 text-xs text-red-400 hover:text-white px-3.5 py-2 rounded-xl transition-all duration-200 font-bold"
              style={{ border: "1px solid rgba(239,68,68,0.15)", background: "rgba(239,68,68,0.03)" }}
              onMouseEnter={e => {
                e.currentTarget.style.background = "rgba(239,68,68,0.9)";
                e.currentTarget.style.borderColor = "rgba(239,68,68,0.5)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = "rgba(239,68,68,0.03)";
                e.currentTarget.style.borderColor = "rgba(239,68,68,0.15)";
              }}>
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('admin.logout')}</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Suspense fallback={
            <div className="w-full min-h-[50vh] flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-white/10 border-t-[#e87a10] animate-spin" />
                <span className="text-white/30 text-xs font-medium">{t('admin.loading')}</span>
              </div>
            </div>
          }>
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
      title={isCollapsed ? t('admin.' + item.key) : undefined}
      className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative overflow-hidden ${
        isCollapsed ? "justify-center" : ""
      }`}
      style={active ? {
        background: "linear-gradient(135deg, rgba(232,122,16,0.15), rgba(232,122,16,0.08))",
        border: "1px solid rgba(232,122,16,0.2)",
        color: "white",
      } : {
        border: "1px solid transparent",
        color: "rgba(255,255,255,0.38)",
      }}>

      {active && (
        <div className={`absolute top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full ${isRtl ? "right-0" : "left-0"}`}
          style={{ background: "linear-gradient(to bottom, #e87a10, #f5a040)" }} />
      )}

      <item.icon className={`w-4 h-4 flex-shrink-0 transition-all duration-200 ${
        active ? "text-[#e87a10]" : "group-hover:text-white/65"
      }`}
        style={active ? { filter: "drop-shadow(0 0 6px rgba(232,122,16,0.5))" } : {}} />

      {!isCollapsed && (
        <span className={`text-sm transition-colors duration-200 ${
          active ? "font-bold text-white" : "font-medium text-white group-hover:text-white"
        }`}>{t('admin.' + item.key)}</span>
      )}

      {!isCollapsed && active && (
        <ChevronRight className={`w-3.5 h-3.5 text-[#e87a10]/60 ${isRtl ? "mr-auto rotate-180" : "ml-auto rotate-0"}`} />
      )}
    </Link>
  );
}