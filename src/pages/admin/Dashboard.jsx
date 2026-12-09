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
  Send,
  FileText,
  RotateCw,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "react-i18next";
import {
  AdminStatCard,
  AdminBadge,
  AdminButton,
  AdminTableSkeleton,
  AdminEmptyState,
  AdminDropdown,
  AdminLeadsChart,
} from "@/components/admin";
import { SUBMISSION_STATUS_OPTIONS } from "./Submissions";
import { toast } from "sonner";
import { useAdminTheme } from "@/lib/AdminThemeContext";
import { logger } from "@/lib/logger";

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
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const { isDark } = useAdminTheme();

  const [stats, setStats] = useState({
    submissions: 0,
    newSubs: 0,
    testimonials: 0,
    articles: 0,
  });
  const [allSubmissions, setAllSubmissions] = useState([]);
  const [recentSubs, setRecentSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const loadData = async (showToast = false) => {
    setLoadError(null);
    try {
      if (showToast) toast.loading("Refreshing data...", { id: "dash-refresh" });
      const [subs, tests, arts] = await Promise.all([
        api.submissions.getAll({ skipCache: showToast }),
        api.testimonials.getAllAdmin(),
        api.articles.getAllAdmin(),
      ]);

      const validSubs = Array.isArray(subs) ? subs : [];
      const validTests = Array.isArray(tests) ? tests : [];
      const validArts = Array.isArray(arts) ? arts : [];

      setAllSubmissions(validSubs);

      setStats({
        submissions: validSubs.length,
        newSubs: validSubs.filter(
          (s) => s.status === "new" || !s.status
        ).length,
        testimonials: validTests.length,
        articles: validArts.filter((a) => a.published).length,
      });

      setRecentSubs(validSubs.slice(0, 6));

      if (showToast) toast.success("Data refreshed!", { id: "dash-refresh" });
    } catch (error) {
      logger.error("Failed to load dashboard data:", error);
      setLoadError(error?.message || "Failed to load dashboard statistics from server.");
      if (showToast) {
        toast.error("Failed to refresh data", { id: "dash-refresh" });
      } else {
        toast.error(error?.message || "Failed to load dashboard statistics");
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Keyboard shortcut: 'r' or 'R' to refresh console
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
      setAllSubmissions((prevAll) => {
        const nextAll = prevAll.map((s) =>
          s.id === id ? { ...s, status: newStatus } : s
        );
        setRecentSubs(nextAll.slice(0, 6));
        setStats((prevStats) => ({
          ...prevStats,
          submissions: nextAll.length,
          newSubs: nextAll.filter((s) => s.status === "new" || !s.status).length,
        }));
        return nextAll;
      });
      toast.success("Submission status updated");
    } catch (err) {
      toast.error(err.message || "Failed to update status");
    }
  };

  const quickActions = [
    {
      label: "Submissions",
      path: "/islamworld/submissions",
      icon: Mail,
    },
    {
      label: "Email Campaigns",
      path: "/islamworld/campaigns",
      icon: Send,
    },
    {
      label: "Invoice Generator",
      path: "/islamworld/invoices",
      icon: FileText,
    },
    {
      label: "Articles",
      path: "/islamworld/articles",
      icon: Newspaper,
    },
    ...(user?.role === "admin"
      ? [
          {
            label: "Testimonials",
            path: "/islamworld/testimonials",
            icon: MessageSquare,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-gsc">
      {/* ── Top Bar Action & Error Notice ── */}
      {loadError && (
        <div className="rounded-lg bg-[#FCE8E6] dark:bg-[#3C1E1E] text-[#C5221F] dark:text-[#F28B82] px-4 py-2.5 text-xs flex items-center justify-between gap-3">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => loadData(true)}
            className="font-semibold underline shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}
      <div className="flex items-center justify-end pb-1">
        <button
          type="button"
          onClick={() => loadData(true)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:text-[#174EA6] dark:hover:text-[#AECBFA] transition-colors cursor-pointer disabled:opacity-50"
          title="Refresh Admin Data (R)"
        >
          <RotateCw className={`w-3.5 h-3.5 text-[#1A73E8] dark:text-[#8AB4F8] ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* ── Stat Cards Grid (2 Lines / 2 Columns on Mobile, 4 on Desktop) ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <AdminStatCard
          label="Total Inquiries"
          value={stats.submissions}
          icon={Mail}
          accentColor="blue"
          loading={loading}
          onClick={() => navigate("/islamworld/submissions")}
        />

        <AdminStatCard
          label="New Inquiries"
          value={stats.newSubs}
          icon={TrendingUp}
          accentColor="amber"
          loading={loading}
          badgeText={stats.newSubs > 0 ? `${stats.newSubs} pending` : "Up to date"}
          badgeVariant={stats.newSubs > 0 ? "urgent" : "default"}
          onClick={() => navigate("/islamworld/submissions")}
        />

        <AdminStatCard
          label="Published Articles"
          value={stats.articles}
          icon={Newspaper}
          accentColor="green"
          loading={loading}
          onClick={() => navigate("/islamworld/articles")}
        />

        {user?.role === "admin" ? (
          <AdminStatCard
            label="Client Testimonials"
            value={stats.testimonials}
            icon={MessageSquare}
            accentColor="purple"
            loading={loading}
            onClick={() => navigate("/islamworld/testimonials")}
          />
        ) : (
          <AdminStatCard
            label="Invoice Receipts"
            value="Active"
            icon={FileText}
            accentColor="purple"
            loading={loading}
            onClick={() => navigate("/islamworld/invoices")}
          />
        )}
      </div>

      {/* ── Performance Trends Graph (Daily, Monthly, 3 Months & Custom Dates) ── */}
      <AdminLeadsChart submissions={allSubmissions} loading={loading} />

      {/* ── Main Two-Column Grid: Recent Inquiries Table & Shortcuts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Recent Submissions Table (2 cols) */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-[#0F2136] rounded-lg overflow-hidden border-0 shadow-none">
            {/* Table Header Bar */}
            <div className="px-5 py-4 flex items-center justify-between gap-4 border-0">
              <div className="flex items-center gap-2.5">
                <h3 className="text-sm font-medium text-[#202124] dark:text-[#E8F0F8]">
                  Recent Inquiries
                </h3>
                <span className="text-[11px] px-2 py-0.2 rounded-full font-mono bg-[#F0F4F9] dark:bg-[#0F2136] text-[#5F6368] dark:text-[#94ADC7]">
                  {recentSubs.length} of {stats.submissions}
                </span>
              </div>

              <AdminButton
                variant="outline"
                size="xs"
                onClick={() => navigate("/islamworld/submissions")}
              >
                <span>View all</span>
                <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
              </AdminButton>
            </div>

            <div>
              {loading ? (
                <div className="p-4">
                  <AdminTableSkeleton rows={4} columns={4} />
                </div>
              ) : recentSubs.length > 0 ? (
                <>
                  {/* Mobile Row Cards (< md) */}
                  <div className="md:hidden divide-y divide-[#DADCE0] dark:divide-[#213D5D] text-xs">
                    {recentSubs.map((s) => (
                      <div
                        key={s.id}
                        className="p-4 space-y-2.5 transition-colors hover:bg-[#F8F9FA] dark:hover:bg-[#0F2136]"
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <div className="w-8 h-8 rounded-full bg-[#1A73E8] text-white text-xs font-medium flex items-center justify-center shrink-0 uppercase">
                              {String(s.name || "C").slice(0, 1)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-medium truncate text-xs text-[#202124] dark:text-[#E8F0F8]">
                                {s.name || "Anonymous Client"}
                              </div>
                              <div className="text-[11px] truncate text-[#5F6368] dark:text-[#94ADC7] mt-0.5">
                                {s.email || s.phone || "No contact info"}
                              </div>
                            </div>
                          </div>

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

                        <div className="pl-10.5 pr-1 text-xs">
                          <span className="text-[#202124] dark:text-[#E8F0F8] truncate block">
                            {s.service || "General Inquiry"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-2 pl-10.5 text-[11px] border-0">
                          <span className="inline-flex items-center gap-1.5 text-[#5F6368] dark:text-[#94ADC7]">
                            <Clock className="w-3 h-3 opacity-60" />
                            {formatDateTime(s.created_at || s.created_date, i18n.language)}
                          </span>

                          <Link
                            to="/islamworld/submissions"
                            className="inline-flex items-center gap-1 font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:underline"
                          >
                            <span>Inspect</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table View (>= md) */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="text-[11px] font-medium text-[#5F6368] dark:text-[#94ADC7] bg-[#F8FAFD] dark:bg-[#081726] border-0">
                          <th className="py-2.5 px-5 font-medium">Client</th>
                          <th className="py-2.5 px-4 font-medium">Service</th>
                          <th className="py-2.5 px-4 font-medium">Received</th>
                          <th className="py-2.5 px-4 font-medium text-left">Status</th>
                          <th className="py-2.5 px-5 font-medium text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0F4F9] dark:divide-[#081726] text-xs">
                        {recentSubs.map((s) => (
                          <tr
                            key={s.id}
                            className="transition-colors hover:bg-[#F8FAFD] dark:hover:bg-[#162C46]"
                          >
                            <td className="py-3 px-5">
                              <div className="flex items-center gap-3">
                                <div className="w-7 h-7 rounded-full bg-[#1A73E8] text-white text-[11px] font-medium flex items-center justify-center shrink-0 uppercase">
                                  {String(s.name || "C").slice(0, 1)}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-medium truncate text-[#202124] dark:text-[#E8F0F8]">
                                    {s.name || "Anonymous Client"}
                                  </div>
                                  <div className="text-[11px] truncate text-[#5F6368] dark:text-[#94ADC7]">
                                    {s.email || s.phone || "No contact info"}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-4 text-[#202124] dark:text-[#E8F0F8]">
                              <span className="truncate max-w-[180px] block font-normal">
                                {s.service || "General Inquiry"}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-[#5F6368] dark:text-[#94ADC7]">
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
                                className="inline-flex items-center text-xs font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:underline"
                              >
                                <span>Inspect</span>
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
          </div>
        </div>

        {/* ── Right Column: Shortcuts & System Info ── */}
        <div className="space-y-6">
          {/* Quick Navigation Card */}
          <div className="bg-white dark:bg-[#0F2136] rounded-lg p-5 border-0 shadow-none">
            <h3 className="text-sm font-medium text-[#202124] dark:text-[#E8F0F8] mb-3">
              Quick Navigation
            </h3>

            <div className="space-y-1">
              {quickActions.map((action, i) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={i}
                    to={action.path}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-[#F0F4F9] dark:hover:bg-[#162C46] transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-[#EEF3FB] dark:bg-[#0E4B82] text-[#1A73E8] dark:text-[#8AB4F8]">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-medium text-[#202124] dark:text-[#E8F0F8] truncate">
                        {action.label}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#5F6368] dark:text-[#94ADC7] opacity-40 group-hover:opacity-100 transition-colors shrink-0" />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* System Status Overview */}
          <div className="bg-white dark:bg-[#0F2136] rounded-lg p-5 border-0 shadow-none space-y-3">
            <h3 className="text-sm font-medium text-[#202124] dark:text-[#E8F0F8]">
              System Status
            </h3>

            <div className="flex items-center justify-between text-xs pb-2 border-0">
              <span className="text-[#5F6368] dark:text-[#94ADC7]">API Connection</span>
              <span className="inline-flex items-center gap-1.5 text-[#1E8E3E] dark:text-[#81C995] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1E8E3E] animate-pulse" />
                Connected
              </span>
            </div>

            <div className="flex items-center justify-between text-xs pb-2 border-0">
              <span className="text-[#5F6368] dark:text-[#94ADC7]">Pending Actions</span>
              <span className="font-medium text-[#202124] dark:text-[#E8F0F8] font-mono">
                {stats.newSubs} unreviewed
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#5F6368] dark:text-[#94ADC7]">Admin Role</span>
              <span className="font-medium capitalize text-[#202124] dark:text-[#E8F0F8]">
                {user?.role || "Administrator"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}