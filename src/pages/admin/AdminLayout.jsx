import { useState, Suspense, useEffect } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import Logo from "@/components/Logo";
import {
  LayoutDashboard, Newspaper, MessageSquare, Mail, Settings,
  LogOut, Menu, X, ExternalLink, ChevronRight
} from "lucide-react";

const navItems = [
  { label: "Dashboard", labelAr: "لوحة التحكم", path: "/admin", icon: LayoutDashboard, exact: true, roles: ['admin', 'editor'] },
  { label: "Articles", labelAr: "المقالات", path: "/admin/articles", icon: Newspaper, roles: ['admin', 'editor'] },
  { label: "Testimonials", labelAr: "التقييمات", path: "/admin/testimonials", icon: MessageSquare, roles: ['admin'] },
  { label: "Submissions", labelAr: "طلبات التواصل", path: "/admin/submissions", icon: Mail, roles: ['admin', 'editor'] },
  { label: "Settings", labelAr: "الإعدادات", path: "/admin/settings", icon: Settings, roles: ['admin', 'editor'] },
];

const groups = [
  { label: "عام", items: [0] },
  { label: "المحتوى", items: [1, 2, 3] },
  { label: "النظام", items: [4] },
];

export default function AdminLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const isActive = (item) =>
    item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);

  const currentPage = navItems.find((n) => isActive(n));

  const filteredNavItems = navItems.filter(item =>
    !item.roles || item.roles.includes(user?.role)
  );

  return (
    <div className="min-h-screen font-heading transition-colors duration-300" dir="rtl"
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
      <aside className={`fixed top-0 right-0 bottom-0 w-64 z-50 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
        sidebarOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
      }`}
        style={{
          background: "linear-gradient(180deg, rgba(1,17,29,0.98) 0%, rgba(2,13,22,0.99) 100%)",
          borderLeft: "1px solid rgba(255,255,255,0.05)",
          backdropFilter: "blur(20px)",
        }}>

        {/* Sidebar top ambient glow */}
        <div className="absolute top-0 right-0 left-0 h-48 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 70% 0%, rgba(232,122,16,0.08) 0%, transparent 70%)" }} />

        {/* Brand */}
        <div className="relative px-5 pt-7 pb-5 flex items-center justify-center">
          <Logo size="small" showText={false} linkTo="/admin"
            className="h-9 w-auto filter brightness-110" />
        </div>

        {/* Separator */}
        <div className="mx-5 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)" }} />

        {/* Nav */}
        <nav className="flex-1 px-3 py-5 overflow-y-auto space-y-5">
          {groups.map((group) => {
            const groupItems = group.items.map(i => filteredNavItems.find(n => n === navItems[i])).filter(Boolean);
            if (!groupItems.length) return null;
            return (
              <div key={group.label}>
                <div className="text-[9px] font-bold uppercase text-white/20 px-3 pb-2 tracking-[0.15em]">{group.label}</div>
                <div className="space-y-0.5">
                  {groupItems.map(item => (
                    <SideNavItem key={item.path} item={item} active={isActive(item)} onClick={() => setSidebarOpen(false)} />
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* User Card */}
        <div className="p-3 relative">
          <div className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
            style={{ background: "linear-gradient(to top, rgba(232,122,16,0.04), transparent)" }} />
          <div className="relative flex items-center gap-3 px-3 py-3 rounded-2xl"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-extrabold flex-shrink-0"
              style={{ background: "linear-gradient(135deg, #e87a10, #f5a040)", boxShadow: "0 4px 12px rgba(232,122,16,0.3)" }}>
              {user?.full_name?.slice(0, 1) || "A"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-white/90 text-xs font-bold truncate leading-none mb-1">{user?.full_name || "Admin"}</div>
              <div className="text-white/35 text-[10px] truncate" dir="ltr">{user?.email || ""}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Main ── */}
      <div className="min-h-screen flex flex-col lg:mr-64 relative z-10">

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

          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white/80 tracking-tight">{currentPage?.labelAr || "Admin"}</span>
          </div>

          <div className="mr-auto flex items-center gap-2">
            <Link to="/" target="_blank"
              className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white/80 px-3.5 py-2 rounded-xl transition-all duration-200 font-semibold"
              style={{ border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.03)" }}>
              <ExternalLink className="w-3.5 h-3.5" />
              <span>عرض الموقع</span>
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
              <span>خروج</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Suspense fallback={
            <div className="w-full min-h-[50vh] flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-white/10 border-t-[#e87a10] animate-spin" />
                <span className="text-white/30 text-xs font-medium">جاري التحميل...</span>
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

function SideNavItem({ item, active, onClick }) {
  return (
    <Link
      to={item.path}
      onClick={onClick}
      className="group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative overflow-hidden"
      style={active ? {
        background: "linear-gradient(135deg, rgba(232,122,16,0.15), rgba(232,122,16,0.08))",
        border: "1px solid rgba(232,122,16,0.2)",
        color: "white",
      } : {
        border: "1px solid transparent",
        color: "rgba(255,255,255,0.38)",
      }}>

      {active && (
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full"
          style={{ background: "linear-gradient(to bottom, #e87a10, #f5a040)" }} />
      )}

      <item.icon className={`w-4 h-4 flex-shrink-0 transition-all duration-200 ${
        active ? "text-[#e87a10]" : "group-hover:text-white/65"
      }`}
        style={active ? { filter: "drop-shadow(0 0 6px rgba(232,122,16,0.5))" } : {}} />

      <span className={`text-sm transition-colors duration-200 ${
        active ? "font-bold text-white" : "font-medium text-white group-hover:text-white"
      }`}>{item.labelAr}</span>

      {active && (
        <ChevronRight className="w-3.5 h-3.5 text-[#e87a10]/60 mr-auto rotate-180" />
      )}
    </Link>
  );
}