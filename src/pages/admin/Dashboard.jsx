import React, { useState, useEffect } from "react";
import { api } from "@/api/apiClient";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  MessageSquare,
  Newspaper,
  TrendingUp,
  ArrowUpRight,
  Clock,
  ChevronRight,
  Calendar,
  Send,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "react-i18next";
import {
  AdminPageHeader,
  AdminStatCard,
  AdminCard,
  AdminCardHeader,
  AdminCardSubStrip,
  AdminCardContent,
  AdminBadge,
  AdminButton,
  AdminTableSkeleton,
  AdminEmptyState,
  AdminDropdown,
} from "@/components/admin";
import { SUBMISSION_STATUS_OPTIONS } from "./Submissions";
import toast from "react-hot-toast";
import { useAdminTheme } from "@/lib/AdminThemeContext";

export function formatDateTime(rawDate, lang = "en") {
  if (!rawDate) return "";
  try {
    const d = new Date(rawDate);
    if (isNaN(d.getTime())) return String(rawDate);
    const datePart = d.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const timePart = d.toLocaleTimeString(lang === "ar" ? "ar-EG" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return `${datePart} • ${timePart}`;
  } catch {
    return String(rawDate);
  }
}

export default function Dashboard() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { adminTheme } = useAdminTheme();

  const themeDashboard = {
    zinc: {
      tableHead: "border-b border-zinc-100 bg-zinc-50/70 text-zinc-400",
      tableDivide: "divide-zinc-100",
      tableRow: "hover:bg-zinc-50/80",
      clientName: "text-zinc-900",
      clientEmail: "text-zinc-500",
      clientAvatar: "bg-zinc-100 text-zinc-700 border-zinc-200/80",
      serviceText: "text-zinc-900",
      timeText: "text-zinc-400",
      actionText: "text-zinc-500 hover:text-zinc-900 group-hover:text-zinc-900",
      shortcutCard: "hover:bg-zinc-50 hover:border-zinc-200 border-transparent",
      shortcutIconBox: "bg-zinc-100 text-zinc-700 group-hover:text-zinc-900",
      shortcutTitle: "text-zinc-900",
      shortcutSub: "text-zinc-400",
      systemBorder: "border-zinc-100",
      systemLabel: "text-zinc-500",
      systemValue: "text-zinc-900",
    },
    dark: {
      tableHead: "border-b border-zinc-800 bg-[#222228] text-zinc-400",
      tableDivide: "divide-zinc-800/80",
      tableRow: "hover:bg-[#202026]",
      clientName: "text-zinc-100",
      clientEmail: "text-zinc-400",
      clientAvatar: "bg-[#272730] text-zinc-200 border-zinc-700",
      serviceText: "text-zinc-100",
      timeText: "text-zinc-400",
      actionText: "text-zinc-400 hover:text-zinc-100 group-hover:text-zinc-100",
      shortcutCard: "hover:bg-[#202026] hover:border-zinc-800 border-transparent",
      shortcutIconBox: "bg-[#272730] text-zinc-300 group-hover:text-zinc-100",
      shortcutTitle: "text-zinc-100",
      shortcutSub: "text-zinc-400",
      systemBorder: "border-zinc-800",
      systemLabel: "text-zinc-400",
      systemValue: "text-zinc-100",
    },
  };
  const th = themeDashboard[adminTheme] || themeDashboard.zinc;

  const [stats, setStats] = useState({
    submissions: 0,
    newSubs: 0,
    testimonials: 0,
    articles: 0,
  });
  const [recentSubs, setRecentSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async (showToast = false) => {
    try {
      if (showToast) toast.loading("Refreshing dashboard...", { id: "dash-refresh" });
      const [subs, tests, arts] = await Promise.all([
        api.submissions.getAll({ skipCache: showToast }),
        api.testimonials.getAllAdmin(),
        api.articles.getAllAdmin(),
      ]);

      const validSubs = Array.isArray(subs) ? subs : [];
      const validTests = Array.isArray(tests) ? tests : [];
      const validArts = Array.isArray(arts) ? arts : [];

      setStats({
        submissions: validSubs.length,
        newSubs: validSubs.filter(
          (s) => s.status === "new" || !s.status
        ).length,
        testimonials: validTests.length,
        articles: validArts.filter((a) => a.published).length,
      });

      setRecentSubs(validSubs.slice(0, 6));
      if (showToast) toast.success("Dashboard refreshed!", { id: "dash-refresh" });
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      if (showToast) toast.error("Failed to refresh dashboard", { id: "dash-refresh" });
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Keyboard shortcut: 'r' or 'R' to refresh dashboard
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInput =
        e.target &&
        (e.target.matches?.("input, textarea, select") ||
          e.target.isContentEditable ||
          e.target.getAttribute?.("role") === "textbox");

      if (isInput) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        loadData(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.submissions.updateStatus(id, newStatus);
      setRecentSubs((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
      );
      toast.success("Status updated");
    } catch (err) {
      toast.error(err.message || "Failed to update status");
    }
  };

  const quickActions = [
    {
      label: t("admin.submissions", "Client Inquiries"),
      sub: "Review incoming client contact forms",
      path: "/islamworld/submissions",
      icon: Mail,
    },
    {
      label: "Email Campaigns",
      sub: "Direct emails & segment broadcasts",
      path: "/islamworld/campaigns",
      icon: Send,
    },
    {
      label: t("admin.invoices", "Invoice Generator"),
      sub: "Draft and export client payment receipts",
      path: "/islamworld/invoices",
      icon: TrendingUp,
    },
    {
      label: t("admin.newArticle", "Publish Article"),
      sub: "Draft or update legal residency news",
      path: "/islamworld/articles",
      icon: Newspaper,
    },
    ...(user?.role === "admin"
      ? [
          {
            label: t("admin.testimonials", "Moderate Reviews"),
            sub: "Approve or review client testimonials",
            path: "/islamworld/testimonials",
            icon: MessageSquare,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <AdminPageHeader
        title={t("admin.dashboard", "Dashboard")}
        description={`Welcome back, ${user?.full_name || "Admin"}. Here is an overview of active inquiries and system activity.`}
        actions={
          <div className="hidden xs:flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-md text-xs text-slate-600 shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>
              {new Date().toLocaleDateString("en-US", {
                weekday: "short",
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        }
      />

      {/* ── Stat Cards Grid (Neutral, Quiet, Information-Dense) ── */}
      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <AdminStatCard
          label={t("admin.totalSubmissions", "Total Inquiries")}
          value={stats.submissions}
          sub="All-time recorded submissions"
          icon={Mail}
          loading={loading}
          onClick={() => navigate("/islamworld/submissions")}
        />

        <AdminStatCard
          label={t("admin.newSubmissions", "New Inquiries")}
          value={stats.newSubs}
          sub="Require review or response"
          icon={TrendingUp}
          loading={loading}
          badgeText={stats.newSubs > 0 ? `${stats.newSubs} pending` : "Up to date"}
          badgeVariant={stats.newSubs > 0 ? "urgent" : "default"}
          onClick={() => navigate("/islamworld/submissions")}
        />

        <AdminStatCard
          label={t("admin.publishedArticles", "Published Articles")}
          value={stats.articles}
          sub="Live articles on public website"
          icon={Newspaper}
          loading={loading}
          onClick={() => navigate("/islamworld/articles")}
        />

        {user?.role === "admin" ? (
          <AdminStatCard
            label={t("admin.testimonials", "Testimonials")}
            value={stats.testimonials}
            sub="Client reviews in database"
            icon={MessageSquare}
            loading={loading}
            onClick={() => navigate("/islamworld/testimonials")}
          />
        ) : (
          <AdminStatCard
            label="Invoices Generated"
            value="Active"
            sub="Official client billing"
            icon={TrendingUp}
            loading={loading}
            onClick={() => navigate("/islamworld/invoices")}
          />
        )}
      </div>

      {/* ── Main Two-Column Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Recent Submissions Table (2 cols) */}
        <div className="lg:col-span-2">
          <AdminCard>
            <AdminCardHeader
              title={t("admin.recentSubmissions", "Recent Client Inquiries")}
              description="Latest prospective clients requesting consultation or immigration assistance"
              action={
                <AdminButton
                  variant="outline"
                  size="xs"
                  onClick={() => navigate("/islamworld/submissions")}
                >
                  <span>{t("admin.viewAll", "View All")}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </AdminButton>
              }
            />

            <AdminCardSubStrip>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Recent Inquiries Stream</span>
                <span className="text-[11px] px-2 py-0.2 rounded font-mono font-medium border bg-zinc-100 dark:bg-[#272730] text-zinc-700 dark:text-zinc-300 border-zinc-200/60 dark:border-zinc-700/60">
                  {recentSubs.length} of {stats.submissions}
                </span>
              </div>
              <div className="text-[11px] text-zinc-400 dark:text-zinc-500 hidden sm:flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Ingestion
                </span>
              </div>
            </AdminCardSubStrip>

            <div>
              {loading ? (
                <div className="p-4">
                  <AdminTableSkeleton rows={4} columns={4} />
                </div>
              ) : recentSubs.length > 0 ? (
                <>
                  {/* ── Mobile View (< md): High-UX Responsive Card Rows (Zero Horizontal Scroll) ── */}
                  <div className="md:hidden divide-y divide-zinc-100 dark:divide-zinc-800/80 text-xs">
                    {recentSubs.map((s) => (
                      <div
                        key={s.id}
                        className="p-3.5 space-y-2.5 transition-colors hover:bg-zinc-50/70 dark:hover:bg-zinc-850/40"
                      >
                        {/* Top: Avatar + Client Name & Contact + Status */}
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <div className={`w-9 h-9 rounded-full font-mono text-xs font-semibold flex items-center justify-center shrink-0 uppercase border shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${th.clientAvatar}`}>
                              {String(s.name || "C").slice(0, 1)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className={`font-semibold truncate text-xs ${th.clientName}`}>
                                {s.name || "Anonymous Client"}
                              </div>
                              <div className={`text-[11px] truncate font-mono ${th.clientEmail} mt-0.5`}>
                                {s.email || s.phone || "No contact info"}
                              </div>
                            </div>
                          </div>

                          {/* Status Dropdown */}
                          <div className="shrink-0">
                            <AdminDropdown
                              variant="pill"
                              size="xs"
                              options={SUBMISSION_STATUS_OPTIONS}
                              value={s.status || "new"}
                              onChange={(newVal) => updateStatus(s.id, newVal)}
                              align="right"
                            />
                          </div>
                        </div>

                        {/* Middle: Service Title */}
                        <div className="pl-11 pr-1 text-xs">
                          <span className={`font-medium ${th.serviceText} truncate block`}>
                            {s.service || "General Inquiry"}
                          </span>
                        </div>

                        {/* Bottom: Date/Time + Open Link */}
                        <div className="flex items-center justify-between pt-2 border-t border-dashed border-zinc-200/60 dark:border-zinc-800/80 pl-11 text-[11px]">
                          <span className={`inline-flex items-center gap-1.5 tabular-nums font-mono ${th.timeText}`}>
                            <Clock className="w-3 h-3 opacity-60" />
                            {formatDateTime(s.created_at || s.created_date, i18n.language)}
                          </span>

                          <Link
                            to="/islamworld/submissions"
                            className={`inline-flex items-center gap-1 font-medium transition-colors ${th.actionText}`}
                          >
                            <span>Open</span>
                            <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* ── Desktop View (>= md): Full Column Headers Table ── */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className={`text-[11px] font-semibold uppercase tracking-wider ${th.tableHead}`}>
                          <th className="py-2.5 px-5">Client</th>
                          <th className="py-2.5 px-4">Service</th>
                          <th className="py-2.5 px-4">Received</th>
                          <th className="py-2.5 px-4 text-left">Status</th>
                          <th className="py-2.5 px-5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y text-xs ${th.tableDivide}`}>
                        {recentSubs.map((s) => (
                          <tr
                            key={s.id}
                            className={`transition-colors group ${th.tableRow}`}
                          >
                            <td className="py-3 px-5">
                              <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full font-mono text-xs font-semibold flex items-center justify-center shrink-0 uppercase border shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${th.clientAvatar}`}>
                                  {String(s.name || "C").slice(0, 1)}
                                </div>
                                <div className="min-w-0">
                                  <div className={`font-semibold truncate ${th.clientName}`}>
                                    {s.name || "Anonymous Client"}
                                  </div>
                                  <div className={`text-[11px] truncate font-mono ${th.clientEmail}`}>
                                    {s.email || s.phone || "No contact info"}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className={`py-3 px-4 ${th.serviceText}`}>
                              <span className="truncate max-w-[180px] block font-medium">
                                {s.service || "General Inquiry"}
                              </span>
                            </td>

                            <td className={`py-3 px-4 tabular-nums font-mono ${th.timeText}`}>
                              <span className="inline-flex items-center gap-1.5 text-[11px]">
                                <Clock className="w-3 h-3 opacity-60" />
                                {formatDateTime(s.created_at || s.created_date, i18n.language)}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-left">
                              <AdminDropdown
                                variant="pill"
                                size="xs"
                                options={SUBMISSION_STATUS_OPTIONS}
                                value={s.status || "new"}
                                onChange={(newVal) => updateStatus(s.id, newVal)}
                                align="left"
                              />
                            </td>

                            <td className="py-3 px-5 text-right">
                              <Link
                                to="/islamworld/submissions"
                                className={`inline-flex items-center text-xs font-medium transition-colors ${th.actionText}`}
                              >
                                <span>Open</span>
                                <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <AdminEmptyState
                  icon={Mail}
                  title="No Inquiries Yet"
                  description="When prospective clients submit contact forms on the website, they will appear here automatically."
                />
              )}
            </div>
          </AdminCard>
        </div>

        {/* Quick Shortcuts & Summary (1 col) */}
        <div className="space-y-6">
          <AdminCard>
            <AdminCardHeader
              title={t("admin.quickActions", "Quick Shortcuts")}
              description="Direct workflow navigation"
            />

            <div className="p-3 space-y-1.5">
              {quickActions.map((action, i) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={i}
                    to={action.path}
                    className={`flex items-center gap-3 p-3 rounded-xl border border-zinc-200/70 dark:border-zinc-800 transition-colors group ${th.shortcutCard}`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-zinc-200/60 dark:border-zinc-700/60 transition-colors ${th.shortcutIconBox}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className={`text-xs font-semibold transition-colors ${th.shortcutTitle}`}>
                        {action.label}
                      </div>
                      <div className={`text-[11px] truncate mt-0.5 ${th.shortcutSub}`}>
                        {action.sub}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-40 group-hover:opacity-100 transition-colors shrink-0" />
                  </Link>
                );
              })}
            </div>
          </AdminCard>

          {/* System Status Summary */}
          <AdminCard>
            <AdminCardHeader
              title={t("admin.systemInfo", "System Overview")}
              description="Platform operations summary"
            />
            <AdminCardContent className="space-y-3 pt-3">
              <div className={`flex items-center justify-between text-xs pb-2 border-b ${th.systemBorder}`}>
                <span className={th.systemLabel}>API Connection</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Connected
                </span>
              </div>
              <div className={`flex items-center justify-between text-xs pb-2 border-b ${th.systemBorder}`}>
                <span className={th.systemLabel}>Pending Actions</span>
                <span className={`font-semibold tabular-nums ${th.systemValue}`}>
                  {stats.newSubs} unreviewed
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className={th.systemLabel}>Active Role</span>
                <span className={`font-semibold capitalize ${th.systemValue}`}>
                  {user?.role || "Administrator"}
                </span>
              </div>
            </AdminCardContent>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}