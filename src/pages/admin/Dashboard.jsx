import { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import { Link } from "react-router-dom";
import { Mail, MessageSquare, Newspaper, TrendingUp, ChevronLeft } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export function StatusBadge({ status }) {
  const map = {
    new: { label: "جديد", cls: "bg-blue-500/10 text-blue-500 border border-blue-500/20" },
    read: { label: "مقروء", cls: "bg-amber-500/10 text-amber-500 border border-amber-500/20" },
    replied: { label: "تم الرد", cls: "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" },
  };
  const s = map[status] || map.new;
  return (
    <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full ${s.cls}`}>
      {s.label}
    </span>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ submissions: 0, newSubs: 0, testimonials: 0, articles: 0 });
  const [recentSubs, setRecentSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [subs, tests, arts] = await Promise.all([
          api.submissions.getAll(),
          api.testimonials.getAllAdmin(),
          api.articles.getAllAdmin(),
        ]);
        setStats({
          submissions: subs.length,
          newSubs: subs.filter(s => s.status === "new" || !s.status).length,
          testimonials: tests.length,
          articles: arts.filter(a => a.published).length,
        });
        setRecentSubs(subs.slice(0, 6));
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  const cards = [
    { label: "إجمالي الطلبات", value: stats.submissions, sub: "contact submissions", icon: Mail, color: "text-[#3a7fad]", bg: "bg-[#3a7fad]/10" },
    { label: "طلبات جديدة", value: stats.newSubs, sub: "require attention", icon: TrendingUp, color: "text-[#e87a10]", bg: "bg-[#e87a10]/10" },
    ...(user?.role === 'admin' ? [{ label: "التقييمات", value: stats.testimonials, sub: "client reviews", icon: MessageSquare, color: "text-emerald-500", bg: "bg-emerald-500/10" }] : []),
    { label: "مقالات منشورة", value: stats.articles, sub: "published articles", icon: Newspaper, color: "text-purple-500", bg: "bg-purple-500/10" },
  ];

  const quickActions = [
    { label: "مقال جديد", sub: "أضف خبراً أو تحديثاً", path: "/admin/articles", color: "bg-[#e87a10]/10 text-[#e87a10] border border-[#e87a10]/20", icon: Newspaper },
    { label: "طلبات التواصل", sub: "راجع الطلبات الجديدة", path: "/admin/submissions", color: "bg-blue-500/10 text-blue-500 border border-blue-500/20", icon: Mail },
    ...(user?.role === 'admin' ? [{ label: "تقييم جديد", sub: "أضف تقييم عميل", path: "/admin/testimonials", color: "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20", icon: MessageSquare }] : []),
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">لوحة التحكم</h1>
          <p className="text-xs text-muted-foreground mt-1 font-medium">
            مرحباً بك في لوحة الإدارة لموقع CrossWorld
          </p>
        </div>
        <div className="bg-card text-card-foreground dark:bg-[#021d30] border border-border/40 dark:border-white/[0.06] rounded-2xl px-4 py-2.5 shadow-sm text-xs font-semibold text-muted-foreground flex items-center gap-2 self-start md:self-auto">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
          <span>{new Date().toLocaleDateString("ar-SA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c, i) => (
          <div 
            key={i} 
            className="bg-card text-card-foreground dark:bg-[#021d30] border border-border/40 dark:border-white/[0.06] rounded-2xl p-6 shadow-sm card-hover hover:border-[#e87a10]/30 transition-all duration-200"
          >
            <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center mb-5`}>
              <c.icon className={`w-5 h-5 ${c.color}`} />
            </div>
            <div className="text-3xl font-extrabold text-foreground leading-none mb-1.5">
              {loading ? <span className="text-muted-foreground/30 animate-pulse">—</span> : c.value}
            </div>
            <div className="text-xs font-bold text-foreground/80">{c.label}</div>
            <div className="text-[10px] text-muted-foreground/60 uppercase tracking-wider font-semibold mt-0.5">{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Submissions */}
        <div className="lg:col-span-2 bg-card text-card-foreground dark:bg-[#021d30] border border-border/40 dark:border-white/[0.06] rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-6 py-4.5 border-b border-border/40 dark:border-white/[0.06]">
            <span className="text-sm font-bold text-foreground">آخر الطلبات المستلمة</span>
            <Link to="/admin/submissions" className="flex items-center gap-1 text-xs text-[#e87a10] hover:text-[#c5660e] transition-colors font-bold">
              <span>عرض الكل</span>
              <ChevronLeft className="w-4 h-4" />
            </Link>
          </div>
          <div className="divide-y divide-border/40 dark:divide-white/[0.04] flex-1">
            {loading ? (
              <div className="p-6 space-y-4">
                {[1,2,3].map(i => <div key={i} className="h-12 bg-muted/50 rounded-xl animate-pulse" />)}
              </div>
            ) : recentSubs.length ? recentSubs.map((s, i) => (
              <div key={s.id} className="flex items-center gap-4 px-6 py-4 hover:bg-black/[0.01] dark:hover:bg-white/[0.01] transition duration-150">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#032c48] to-[#0d4268] text-white text-xs font-bold flex items-center justify-center flex-shrink-0 shadow-sm">
                  {s.name?.slice(0,1).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-foreground truncate">{s.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{s.service || "استشارة عامة"}</div>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <span className="text-[10px] text-muted-foreground/60 font-semibold">{s.created_date?.slice(0,10)}</span>
                  <StatusBadge status={s.status} />
                </div>
              </div>
            )) : (
              <div className="text-center py-16">
                <Mail className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground font-semibold">لا توجد طلبات جديدة حالياً</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card text-card-foreground dark:bg-[#021d30] border border-border/40 dark:border-white/[0.06] rounded-2xl shadow-sm p-6 space-y-6">
          <div>
            <h2 className="text-sm font-bold text-foreground">إجراءات سريعة</h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">الوصول السريع للمهام الإدارية اليومية</p>
          </div>
          <div className="space-y-3">
            {quickActions.map((a, i) => (
              <Link 
                key={i} 
                to={a.path} 
                className="flex items-center gap-3.5 p-3.5 rounded-2xl hover:bg-black/[0.02] dark:hover:bg-white/[0.02] border border-transparent hover:border-border/40 dark:hover:border-white/[0.06] transition-all duration-200 group"
              >
                <div className={`w-10 h-10 rounded-xl ${a.color} flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105`}>
                  <a.icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-foreground group-hover:text-[#e87a10] transition-colors">{a.label}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5 font-medium">{a.sub}</div>
                </div>
                <ChevronLeft className="w-4 h-4 text-muted-foreground/50 group-hover:text-foreground transition-colors mr-auto" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}