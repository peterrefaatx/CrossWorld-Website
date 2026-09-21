import { useState, useEffect, useRef } from "react";
import { api } from "@/api/apiClient";
import { Link } from "react-router-dom";
import { Mail, MessageSquare, Newspaper, TrendingUp, ChevronLeft, ArrowUpRight, Clock } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "react-i18next";

export function formatDateTime(rawDate, lang = "ar") {
  if (!rawDate) return "";
  try {
    const d = new Date(rawDate);
    if (isNaN(d.getTime())) return String(rawDate);
    const isAr = lang === "ar";
    const datePart = d.toLocaleDateString(isAr ? "ar-EG" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const timePart = d.toLocaleTimeString(isAr ? "ar-EG" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return `${datePart} • ${timePart}`;
  } catch {
    return String(rawDate);
  }
}

export function StatusBadge({ status }) {
  const { t } = useTranslation();
  const map = {
    new: { label: t('admin.statusNew'), color: "#3b82f6", bg: "rgba(59,130,246,0.1)", border: "rgba(59,130,246,0.2)" },
    read: { label: t('admin.statusRead'), color: "#f59e0b", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.2)" },
    replied: { label: t('admin.statusReplied'), color: "#10b981", bg: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.2)" },
    pending: { label: t('admin.statusPending'), color: "#8b5cf6", bg: "rgba(139,92,246,0.1)", border: "rgba(139,92,246,0.2)" },
    done: { label: t('admin.statusDone'), color: "#10b981", bg: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.2)" },
  };
  const s = map[status] || map.new;
  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full"
      style={{ color: s.color, background: s.bg, border: `1px solid ${s.border}` }}>
      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: s.color }} />
      {s.label}
    </span>
  );
}

function AnimatedCounter({ value, loading }) {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef();

  useEffect(() => {
    if (loading || value === 0) { setDisplay(value); return; }
    let start = 0;
    const duration = 800;
    const startTime = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.floor(ease * value));
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
      else setDisplay(value);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, loading]);

  if (loading) return <span className="inline-block w-10 h-8 rounded-lg animate-pulse" style={{ background: "rgba(255,255,255,0.06)" }} />;
  return <span>{display}</span>;
}

const cardDefs = [
  {
    key: "submissions", labelKey: "admin.totalSubmissions", sub: "Contact Submissions",
    icon: Mail, color: "#3a7fad",
    gradient: "linear-gradient(135deg, rgba(58,127,173,0.15), rgba(58,127,173,0.05))",
    glow: "rgba(58,127,173,0.4)",
  },
  {
    key: "newSubs", labelKey: "admin.newSubmissions", sub: "Require Attention",
    icon: TrendingUp, color: "#e87a10",
    gradient: "linear-gradient(135deg, rgba(232,122,16,0.15), rgba(232,122,16,0.05))",
    glow: "rgba(232,122,16,0.4)",
  },
  {
    key: "testimonials", labelKey: "admin.testimonials", sub: "Client Reviews",
    icon: MessageSquare, color: "#10b981",
    gradient: "linear-gradient(135deg, rgba(16,185,129,0.15), rgba(16,185,129,0.05))",
    glow: "rgba(16,185,129,0.4)",
    adminOnly: true,
  },
  {
    key: "articles", labelKey: "admin.publishedArticles", sub: "Published Articles",
    icon: Newspaper, color: "#8b5cf6",
    gradient: "linear-gradient(135deg, rgba(139,92,246,0.15), rgba(139,92,246,0.05))",
    glow: "rgba(139,92,246,0.4)",
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const isRtl = true;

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

  const visibleCards = cardDefs.filter(c => !c.adminOnly || user?.role === 'admin');

  const quickActions = [
    { label: t('admin.newArticle'), sub: t('admin.addArticleDesc'), path: "/islamworld/articles", color: "#e87a10", icon: Newspaper },
    { label: t('admin.submissions'), sub: t('admin.reviewSubmissionsDesc'), path: "/islamworld/submissions", color: "#3a7fad", icon: Mail },
    ...(user?.role === 'admin' ? [{ label: t('admin.addTestimonial'), sub: t('admin.addTestimonialDesc'), path: "/islamworld/testimonials", color: "#10b981", icon: MessageSquare }] : []),
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">{t('admin.dashboard')}</h1>
          <p className="text-sm text-white/35 mt-1 font-medium">{t('admin.welcome')} {user?.full_name || "Admin"} 👋</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl self-start sm:self-auto"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold text-white/50">
            {new Date().toLocaleDateString(isRtl ? "ar-SA" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {visibleCards.map((c, i) => (
          <div key={c.key}
            className="relative rounded-2xl p-5 overflow-hidden group cursor-default transition-all duration-300 hover:scale-[1.03]"
            style={{
              background: c.gradient,
              border: "1px solid rgba(255,255,255,0.07)",
              animationDelay: `${i * 100}ms`,
            }}>

            {/* Glow on hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
              style={{ background: `radial-gradient(ellipse at 50% 0%, ${c.glow.replace('0.4', '0.08')} 0%, transparent 70%)` }} />

            {/* Corner accent */}
            <div className="absolute top-0 left-0 w-24 h-24 rounded-full -translate-x-12 -translate-y-12 opacity-20 transition-opacity group-hover:opacity-40"
              style={{ background: `radial-gradient(circle, ${c.color}, transparent)` }} />

            <div className="relative">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ background: `${c.color}22`, border: `1px solid ${c.color}33` }}>
                <c.icon className="w-5 h-5" style={{ color: c.color, filter: `drop-shadow(0 0 6px ${c.color}80)` }} />
              </div>
              <div className="text-3xl font-extrabold text-white leading-none mb-1.5">
                <AnimatedCounter value={stats[c.key]} loading={loading} />
              </div>
              <div className="text-xs font-bold text-white/75">{t(c.labelKey)}</div>
              <div className="text-[10px] text-white/30 uppercase tracking-wider font-semibold mt-0.5">{c.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Submissions */}
        <div className="lg:col-span-2 rounded-2xl overflow-hidden flex flex-col"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>

          <div className="flex items-center justify-between px-6 py-4"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
            <div>
              <span className="text-sm font-bold text-white">{t('admin.recentSubmissions')}</span>
              <div className="text-[10px] text-white/30 font-medium mt-0.5">Recent Submissions</div>
            </div>
            <Link to="/islamworld/submissions"
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl transition-all duration-200"
              style={{ color: "#e87a10", background: "rgba(232,122,16,0.08)", border: "1px solid rgba(232,122,16,0.15)" }}>
              <span>{t('admin.viewAll')}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1">
            {loading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-9 h-9 rounded-xl animate-pulse" style={{ background: "rgba(255,255,255,0.06)" }} />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-40 rounded animate-pulse" style={{ background: "rgba(255,255,255,0.06)" }} />
                      <div className="h-2.5 w-24 rounded animate-pulse" style={{ background: "rgba(255,255,255,0.04)" }} />
                    </div>
                    <div className="h-5 w-16 rounded-full animate-pulse" style={{ background: "rgba(255,255,255,0.06)" }} />
                  </div>
                ))}
              </div>
            ) : recentSubs.length ? recentSubs.map((s, i) => (
              <div key={s.id}
                className="flex items-center gap-4 px-6 py-3.5 transition-all duration-150 hover:bg-white/[0.02] group"
                style={{ borderBottom: i < recentSubs.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>

                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-extrabold flex-shrink-0"
                  style={{ background: "linear-gradient(135deg, #032c48, #0d4268)" }}>
                  {s.name?.slice(0, 1).toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-white/85 truncate group-hover:text-white transition-colors">{s.name}</div>
                  <div className="text-[11px] text-white/35 mt-0.5 font-medium">{s.service || t('admin.generalConsultation')}</div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-[10px] text-white/40 font-semibold hidden sm:flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5 text-white/25" />
                    {formatDateTime(s.created_at || s.created_date, i18n.language)}
                  </span>
                  <StatusBadge status={s.status} />
                </div>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <Mail className="w-6 h-6 text-white/20" />
                </div>
                <p className="text-sm text-white/30 font-semibold">{t('admin.noNewSubmissions')}</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl p-5 space-y-5"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div>
            <h2 className="text-sm font-bold text-white">{t('admin.quickActions')}</h2>
            <p className="text-[11px] text-white/30 mt-0.5 font-medium">Quick Actions</p>
          </div>

          <div className="space-y-2">
            {quickActions.map((a, i) => (
              <Link key={i} to={a.path}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl transition-all duration-200 group relative overflow-hidden"
                style={{ border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>

                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  style={{ background: `linear-gradient(135deg, ${a.color}10, transparent)` }} />

                <div className="relative w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105"
                  style={{ background: `${a.color}18`, border: `1px solid ${a.color}30` }}>
                  <a.icon className="w-5 h-5" style={{ color: a.color }} />
                </div>

                <div className="relative flex-1 min-w-0">
                  <div className="text-xs font-bold text-white/75 group-hover:text-white transition-colors">{a.label}</div>
                  <div className="text-[10px] text-white/30 mt-0.5 font-medium">{a.sub}</div>
                </div>

                <ChevronLeft className={`relative w-4 h-4 text-white/20 group-hover:text-white/50 transition-all duration-200 ${
                  isRtl 
                    ? "group-hover:-translate-x-0.5 mr-auto rotate-0" 
                    : "group-hover:translate-x-0.5 ml-auto rotate-180"
                }`} />
              </Link>
            ))}
          </div>

          {/* System info */}
          <div className="pt-3" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
            <div className="text-[9px] uppercase font-bold text-white/20 tracking-widest mb-3">{t('admin.systemInfo')}</div>
            <div className="space-y-2">
              {[
                { label: t('admin.status'), value: "Online", color: "#10b981" },
                { label: t('admin.total'), value: `${stats.submissions} ${isRtl ? "طلب" : "submissions"}`, color: "#3a7fad" },
                { label: t('admin.needsAttention'), value: `${stats.newSubs} ${isRtl ? "جديد" : "new"}`, color: "#e87a10" },
              ].map((row, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-[11px] text-white/35 font-medium">{row.label}</span>
                  <span className="text-[11px] font-bold" style={{ color: row.color }}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}