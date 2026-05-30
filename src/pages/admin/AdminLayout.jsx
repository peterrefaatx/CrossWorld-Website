import { useState, Suspense } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import Logo from "@/components/Logo";
import {
  LayoutDashboard, Newspaper, MessageSquare, Mail, Settings, LogOut, Menu, X, ExternalLink
} from "lucide-react";

const navItems = [
  { label: "Dashboard", labelAr: "لوحة التحكم", path: "/admin", icon: LayoutDashboard, exact: true, roles: ['admin', 'editor'] },
  { label: "Articles", labelAr: "المقالات", path: "/admin/articles", icon: Newspaper, roles: ['admin', 'editor'] },
  { label: "Testimonials", labelAr: "التقييمات", path: "/admin/testimonials", icon: MessageSquare, roles: ['admin'] },
  { label: "Submissions", labelAr: "طلبات التواصل", path: "/admin/submissions", icon: Mail, roles: ['admin', 'editor'] },
  { label: "Settings", labelAr: "الإعدادات", path: "/admin/settings", icon: Settings, roles: ['admin', 'editor'] },
];

export default function AdminLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (item) =>
    item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);

  const currentPage = navItems.find((n) => isActive(n));
  
  // Filter nav items based on user role
  const filteredNavItems = navItems.filter(item => 
    !item.roles || item.roles.includes(user?.role)
  );

  return (
    <div className="min-h-screen bg-[#f5f5f7] dark:bg-[#01111d] font-heading transition-colors duration-200" dir="rtl">
      {/* ── Sidebar ── */}
      <aside className={`fixed top-0 right-0 bottom-0 w-60 bg-[#021d30] border-l border-white/[0.06] z-50 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
        sidebarOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
      }`}>
        {/* Brand */}
        <div className="px-6 pt-8 pb-6 border-b border-white/[0.04]">
          <div className="flex items-center gap-3">
            <Logo size="small" showText={false} linkTo="/admin" className="h-8 w-auto filter brightness-110" />
            <div>
              <div className="text-white text-sm font-bold leading-none tracking-tight">CrossWorld</div>
              <div className="text-white/30 text-[9px] mt-1 uppercase tracking-wider font-semibold">Admin Panel</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          <div className="text-[9px] font-bold uppercase text-white/20 px-3.5 pb-2.5 tracking-widest">المحتوى العام • General</div>
          {filteredNavItems.slice(0, 1).map(item => <SideNavItem key={item.path} item={item} active={isActive(item)} onClick={() => setSidebarOpen(false)} />)}
          <div className="text-[9px] font-bold uppercase text-white/20 px-3.5 pb-2.5 pt-6 tracking-widest">إدارة البيانات • Content</div>
          {filteredNavItems.slice(1, 4).map(item => <SideNavItem key={item.path} item={item} active={isActive(item)} onClick={() => setSidebarOpen(false)} />)}
          <div className="text-[9px] font-bold uppercase text-white/20 px-3.5 pb-2.5 pt-6 tracking-widest">النظام • System</div>
          {filteredNavItems.slice(4).map(item => <SideNavItem key={item.path} item={item} active={isActive(item)} onClick={() => setSidebarOpen(false)} />)}
        </nav>

        {/* User Info */}
        <div className="p-4 border-t border-white/[0.05] bg-[#000b13]/30">
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#e87a10] to-[#f08c28] flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-md shadow-[#e87a10]/10">
              {user?.full_name?.slice(0,1) || "A"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-white/80 text-xs font-semibold truncate leading-none mb-0.5">{user?.full_name || "Admin"}</div>
              <div className="text-white/30 text-[10px] truncate">{user?.email || ""}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* ── Main ── */}
      <div className="min-h-screen flex flex-col lg:mr-60">
        {/* Topbar */}
        <header className="bg-card/85 text-card-foreground/80 dark:bg-[#021d30]/85 backdrop-blur-xl border-b border-border/40 dark:border-white/[0.06] px-6 py-0 flex items-center gap-3 sticky top-0 z-20 h-14">
          <button className="lg:hidden p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X className="w-4 h-4 text-card-foreground" /> : <Menu className="w-4 h-4 text-card-foreground" />}
          </button>
          <div>
            <span className="text-sm font-bold text-foreground tracking-tight">{currentPage?.labelAr || "Admin"}</span>
          </div>
          <div className="mr-auto flex items-center gap-2">
            <Link to="/" target="_blank" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition px-3.5 py-2 rounded-xl bg-[#f5f5f7]/50 dark:bg-[#000b13]/30 border border-border/40 dark:border-white/[0.06] hover:border-border transition-all">
              <ExternalLink className="w-3.5 h-3.5" />
              <span>عرض الموقع</span>
            </Link>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 text-xs text-red-500 hover:text-white transition px-3.5 py-2 rounded-xl border border-red-500/10 hover:bg-red-500 hover:border-red-500 transition-all font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Suspense fallback={
            <div className="w-full min-h-[50vh] flex flex-col items-center justify-center bg-transparent">
              <div className="w-8 h-8 border-4 border-[#e87a10]/20 border-t-[#e87a10] rounded-full animate-spin"></div>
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
      className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
        active
          ? "bg-white/[0.08] text-white shadow-sm border border-white/[0.06] text-glow"
          : "text-white/40 hover:text-white/75 hover:bg-white/[0.03] border border-transparent"
      }`}
    >
      <item.icon className={`w-4 h-4 flex-shrink-0 transition-colors ${active ? "text-[#e87a10]" : ""}`} />
      <span>{item.labelAr}</span>
    </Link>
  );
}