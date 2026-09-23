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
    new: { label: t('admin.statusNew', 'New'), color: "#F15F22", bg: "#FFF2EB", border: "#FDD9C7" },
    read: { label: t('admin.statusRead', 'Read'), color: "#032C48", bg: "#EEF4F8", border: "#D6E4EE" },
    replied: { label: t('admin.statusReplied', 'Replied'), color: "#7C3AED", bg: "#F4F1FB", border: "#DFD6F7" },
    pending: { label: t('admin.statusPending', 'Pending'), color: "#D97706", bg: "#FEF3C7", border: "#FDE68A" },
    done: { label: t('admin.statusDone', 'Done'), color: "#059669", bg: "#EDF8F1", border: "#CEEED9" },
  };
  const s = map[status] || map.new;
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-[7px]"
      style={{ color: s.color, background: s.bg, border: `1px solid ${s.border}` }}
    >
      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: s.color }} />
      {s.label}
    </span>
  );
}

function AnimatedCounter({ value, loading }) {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef();

  useEffect(() => {
    if (loading || value === 0) {
      setDisplay(value);
      return;
    }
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

  if (loading) return <span className="inline-block w-10 h-8 rounded-[7px] animate-pulse bg-slate-200/60" />;
  return <span>{display}</span>;
}

const cardDefs = [
  {
    key: "submissions",
    labelKey: "admin.totalSubmissions",
    sub: "Contact Submissions",
    icon: Mail,
    color: "#032C48",
    cardBg: "bg-[#EEF4F8]",
    cardBorder: "border-[#D6E4EE]",
  },
  {
    key: "newSubs",
    labelKey: "admin.newSubmissions",
    sub: "Require Attention",
    icon: TrendingUp,
    color: "#F15F22",
    cardBg: "bg-[#FFF2EB]",
    cardBorder: "border-[#FDD9C7]",
  },
  {
    key: "testimonials",
    labelKey: "admin.testimonials",
    sub: "Client Reviews",
    icon: MessageSquare,
    color: "#059669",
    cardBg: "bg-[#EDF8F1]",
    cardBorder: "border-[#CEEED9]",
    adminOnly: true,
  },
  {
    key: "articles",
    labelKey: "admin.publishedArticles",
    sub: "Published Articles",
    icon: Newspaper,
    color: "#7C3AED",
    cardBg: "bg-[#F4F1FB]",
    cardBorder: "border-[#DFD6F7]",
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const isRtl = false;
  const [stats, setStats] = useState({ submissions: 0, newSubs: 0, testimonials: 0, articles: 0 });
  const [recentSubs, setRecentSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [subs, tests, arts] = await Promise.all([
          api.submissions.getAll({ skipCache: true }),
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
    { label: t('admin.newArticle', 'New Article'), sub: t('admin.addArticleDesc', 'Add a news article'), path: "/islamworld/articles", color: "#F15F22", icon: Newspaper },
    { label: t('admin.submissions', 'Submissions'), sub: t('admin.reviewSubmissionsDesc', 'Review client inquiries'), path: "/islamworld/submissions", color: "#032C48", icon: Mail },
    ...(user?.role === 'admin' ? [{ label: t('admin.addTestimonial', 'Testimonials'), sub: t('admin.addTestimonialDesc', 'Manage client reviews'), path: "/islamworld/testimonials", color: "#059669", icon: MessageSquare }] : []),
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#032C48] tracking-tight">{t('admin.dashboard', 'Dashboard')}</h1>
          <p className="text-sm text-[#032C48]/40 mt-1 font-medium">{t('admin.welcome', 'Welcome,')} {user?.full_name || "Admin"} 👋</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-[7px] self-start sm:self-auto bg-white border border-slate-100">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold text-[#032C48]/60">
            {new Date().toLocaleDateString(isRtl ? "ar-SA" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </span>
        </div>
      </div>

      {/* 4 Light Color Palette Stat Cards (No icon containers) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {visibleCards.map((c, i) => (
          <div
            key={c.key}
            className={`relative rounded-[7px] p-3.5 sm:p-5 border transition-all duration-200 hover:-translate-y-0.5 ${c.cardBg} ${c.cardBorder}`}
          >
            {/* Bare Icon without container box */}
            <c.icon className="w-5 h-5 sm:w-6 sm:h-6 mb-2 sm:mb-3" style={{ color: c.color }} />
            
            <div className="text-2xl sm:text-3xl font-extrabold font-space leading-none mb-1 sm:mb-1.5" style={{ color: c.color }}>
              <AnimatedCounter value={stats[c.key]} loading={loading} />
            </div>
            <div className="text-[11px] sm:text-xs font-bold text-[#032C48]/80 truncate">{t(c.labelKey)}</div>
            <div className="text-[9px] sm:text-[10px] text-[#032C48]/40 uppercase tracking-wider font-semibold mt-0.5 truncate">{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
        {/* Recent Submissions */}
        <div className="lg:col-span-2 rounded-[7px] overflow-hidden flex flex-col bg-white border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100">
            <div>
              <span className="text-sm font-bold text-[#032C48]">{t('admin.recentSubmissions', 'Recent Submissions')}</span>
              <div className="text-[10px] text-[#032C48]/35 font-medium mt-0.5">Latest Inquiries</div>
            </div>
            <Link
              to="/islamworld/submissions"
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-[7px] transition-all duration-200 text-[#F15F22] bg-[#FFF2EB] border border-[#FDD9C7] hover:bg-[#FDE2D2]"
            >
              <span>{t('admin.viewAll', 'View All')}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1">
            {loading ? (
              <div className="p-4 sm:p-6 space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center gap-3 sm:gap-4">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-[7px] animate-pulse bg-slate-100 flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-32 sm:w-40 rounded animate-pulse bg-slate-100" />
                      <div className="h-2.5 w-20 sm:w-24 rounded animate-pulse bg-slate-100" />
                    </div>
                    <div className="h-5 w-14 sm:w-16 rounded-full animate-pulse bg-slate-100 flex-shrink-0" />
                  </div>
                ))}
              </div>
            ) : recentSubs.length ? (
              recentSubs.map((s, i) => (
                <div
                  key={s.id}
                  className="flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3 sm:py-3.5 transition-all duration-150 hover:bg-slate-50 group"
                  style={{ borderBottom: i < recentSubs.length - 1 ? "1px solid #f1f5f9" : "none" }}
                >
                  <div
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-[7px] flex items-center justify-center text-white text-xs font-extrabold flex-shrink-0"
                    style={{ background: "#032C48" }}
                  >
                    {String(s.name || "C").slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-[#032C48]/85 truncate group-hover:text-[#032C48] transition-colors">{s.name}</div>
                    <div className="text-[11px] text-[#032C48]/40 mt-0.5 font-medium">{s.service || t('admin.generalConsultation', 'General Consultation')}</div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-[10px] text-[#032C48]/50 font-semibold hidden sm:flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5 text-[#032C48]/30" />
                      {formatDateTime(s.created_at || s.created_date, i18n.language)}
                    </span>
                    <StatusBadge status={s.status} />
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-12 h-12 rounded-[7px] flex items-center justify-center mb-3 bg-white border border-slate-100">
                  <Mail className="w-6 h-6 text-[#032C48]/20" />
                </div>
                <p className="text-sm text-[#032C48]/35 font-semibold">{t('admin.noNewSubmissions', 'No submissions found')}</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions & System Info */}
        <div className="rounded-[7px] p-5 space-y-5 bg-white border border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-[#032C48]">{t('admin.quickActions', 'Quick Actions')}</h2>
            <p className="text-[11px] text-[#032C48]/35 mt-0.5 font-medium">Shortcuts</p>
          </div>
          <div className="space-y-2">
            {quickActions.map((a, i) => (
              <Link
                key={i}
                to={a.path}
                className="flex items-center gap-3.5 p-3.5 rounded-[7px] transition-all duration-200 group bg-slate-50/60 border border-slate-100 hover:bg-slate-100/70"
              >
                {/* Bare Icon without container */}
                <a.icon className="w-5 h-5 flex-shrink-0" style={{ color: a.color }} />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-[#032C48]/85 group-hover:text-[#032C48] transition-colors">{a.label}</div>
                  <div className="text-[10px] text-[#032C48]/40 mt-0.5 font-medium">{a.sub}</div>
                </div>
                <ChevronLeft className="w-4 h-4 text-[#032C48]/25 group-hover:text-[#032C48]/60 transition-all ml-auto rotate-180" />
              </Link>
            ))}
          </div>

          {/* System info */}
          <div className="pt-3 border-t border-slate-100">
            <div className="text-[9px] uppercase font-bold text-[#032C48]/25 tracking-widest mb-3">{t('admin.systemInfo', 'System Status')}</div>
            <div className="space-y-2">
              {[
                { label: t('admin.status', 'Status'), value: "Online", color: "#032C48" },
                { label: t('admin.total', 'Total'), value: `${stats.submissions} submissions`, color: "#032C48" },
                { label: t('admin.needsAttention', 'Pending'), value: `${stats.newSubs} new`, color: "#F15F22" },
              ].map((row, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-[11px] text-[#032C48]/40 font-medium">{row.label}</span>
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