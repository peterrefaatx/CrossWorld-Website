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
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "react-i18next";
import {
  AdminPageHeader,
  AdminStatCard,
  AdminCard,
  AdminCardHeader,
  AdminCardContent,
  AdminBadge,
  AdminButton,
  AdminTableSkeleton,
  AdminEmptyState,
} from "@/components/admin";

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

  const [stats, setStats] = useState({
    submissions: 0,
    newSubs: 0,
    testimonials: 0,
    articles: 0,
  });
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
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      }
      setLoading(false);
    };

    loadData();
  }, []);

  const quickActions = [
    {
      label: t("admin.submissions", "Client Inquiries"),
      sub: "Review incoming client contact forms",
      path: "/islamworld/submissions",
      icon: Mail,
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
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-md text-xs text-slate-600 shadow-2xs">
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

            <div className="overflow-x-auto">
              {loading ? (
                <AdminTableSkeleton rows={4} columns={4} />
              ) : recentSubs.length > 0 ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      <th className="py-2.5 px-5">Client</th>
                      <th className="py-2.5 px-4 hidden sm:table-cell">Service</th>
                      <th className="py-2.5 px-4 hidden md:table-cell">Received</th>
                      <th className="py-2.5 px-4 text-center">Status</th>
                      <th className="py-2.5 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {recentSubs.map((s) => (
                      <tr
                        key={s.id}
                        className="hover:bg-slate-50/70 transition-colors group"
                      >
                        <td className="py-3 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 text-slate-800 font-semibold flex items-center justify-center shrink-0 uppercase text-[11px]">
                              {String(s.name || "C").slice(0, 1)}
                            </div>
                            <div className="min-w-0">
                              <div className="font-medium text-slate-900 truncate">
                                {s.name || "Anonymous Client"}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                {s.email || s.phone || "No contact info"}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 hidden sm:table-cell text-slate-600">
                          <span className="truncate max-w-[180px] block">
                            {s.service || "General Inquiry"}
                          </span>
                        </td>

                        <td className="py-3 px-4 hidden md:table-cell text-slate-400 tabular-nums">
                          <span className="inline-flex items-center gap-1.5 text-[11px]">
                            <Clock className="w-3 h-3 text-slate-300" />
                            {formatDateTime(s.created_at || s.created_date, i18n.language)}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-center">
                          <AdminBadge status={s.status} />
                        </td>

                        <td className="py-3 px-5 text-right">
                          <Link
                            to="/islamworld/submissions"
                            className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-900 group-hover:text-[#032C48] transition-colors"
                          >
                            <span>Open</span>
                            <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
                    className="flex items-center gap-3 p-3 rounded-md hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center text-slate-600 shrink-0 group-hover:text-slate-900 transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-900 group-hover:text-[#032C48] transition-colors">
                        {action.label}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {action.sub}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors shrink-0" />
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
              <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
                <span className="text-slate-500">API Connection</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Connected
                </span>
              </div>
              <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
                <span className="text-slate-500">Pending Actions</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {stats.newSubs} unreviewed
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Active Role</span>
                <span className="font-semibold text-slate-900 capitalize">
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